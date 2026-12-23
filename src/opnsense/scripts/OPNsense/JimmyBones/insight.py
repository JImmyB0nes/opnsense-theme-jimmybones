#!/usr/local/bin/python3

import calendar
import glob
import ipaddress
import json
import os
import re
import sqlite3
import sys
import time
import xml.etree.ElementTree as ET
from datetime import datetime

sys.dont_write_bytecode = True
import geomap
import monitor

CONFIG = '/conf/config.xml'
NETFLOW_DIR = '/var/netflow'
EVE = '/var/log/suricata/eve.json'
SURICATA_PID = '/var/run/suricata.pid'
CSCLI = '/usr/local/bin/cscli'
CACHE = os.path.join(monitor.DB_DIR, 'threats.json')
CACHE_TTL = 45
EVE_BUDGET = 64 * 1024 * 1024
DAY = 86400
TOP_HOSTS = 15


def config():
    try:
        return ET.parse(CONFIG).getroot()
    except (OSError, ET.ParseError):
        return ET.Element('opnsense')


def run_json(cmd, timeout):
    try:
        return json.loads(monitor.run(cmd, timeout=timeout) or 'null')
    except ValueError:
        return None


def wan_devices(root):
    egress = [x for x in (root.findtext('OPNsense/Netflow/capture/egress_only') or '').split(',') if x]
    captured = (root.findtext('OPNsense/Netflow/capture/interfaces') or '').split(',')
    found = set()
    missing = False
    for node in root.findall('interfaces/*'):
        dev = (node.findtext('if') or '').strip()
        kind = (node.findtext('ipaddr') or '').strip().lower()
        gateway = (node.findtext('gateway') or '').strip().lower()
        if dev and (node.tag in egress or node.tag == 'wan' or kind in ('dhcp', 'pppoe', 'pptp', 'l2tp', 'ppp') or
                    gateway not in ('', 'none')):
            found.add(dev)
            missing = missing or (node.tag in captured and node.tag not in egress)
    return found, missing


def own_addresses():
    found = set()
    for m in re.finditer(r'^\s+inet6? ([0-9A-Fa-f:.]+)', monitor.run(['/sbin/ifconfig', '-a']), re.M):
        found.add(m.group(1).lower())
    return found


def address_owners():
    owners = {}
    try:
        rows = json.loads(monitor.run(['/usr/sbin/arp', '-an', '--libxo', 'json'])).get('arp', {}).get('arp-cache', [])
    except (ValueError, AttributeError):
        rows = []
    for r in rows:
        mac = str(r.get('mac-address') or '').lower()
        if re.match(r'^([0-9a-f]{2}:){5}[0-9a-f]{2}$', mac):
            owners[str(r.get('ip-address') or '')] = mac
    for line in monitor.run(['/usr/sbin/ndp', '-an']).splitlines()[1:]:
        p = line.split()
        if len(p) >= 3 and re.match(r'^([0-9a-f]{1,2}:){5}[0-9a-f]{1,2}$', p[1]):
            owners[p[0].split('%')[0].lower()] = ':'.join(x.zfill(2) for x in p[1].split(':'))
    known = monitor.read_json(monitor.DEVICES, {}).get('devices')
    known = known if isinstance(known, dict) else {}
    for mac, d in sorted(((m, d) for m, d in known.items() if isinstance(d, dict)), key=lambda x: x[1].get('last') or 0, reverse=True):
        for key in ('ip', 'ip6'):
            if d.get(key):
                owners.setdefault(str(d[key]).lower(), mac)
    return owners, known


def usable(value, own):
    try:
        addr = ipaddress.ip_address(value)
    except ValueError:
        return False
    if value.lower() in own or addr.is_multicast or addr.is_loopback or addr.is_link_local or addr.is_unspecified:
        return False
    return not (addr.version == 4 and (value.endswith('.255') or value == '0.0.0.0'))


def window(kind, now):
    if kind == 'today':
        lt = time.localtime(now)
        start = int(time.mktime((lt.tm_year, lt.tm_mon, lt.tm_mday, 0, 0, 0, 0, 0, -1)))
        first = start - start % 3600
        return 3600, [first + i * 3600 for i in range((int(now) - first) // 3600 + 1)]
    days = 30 if kind == 'month' else 7
    today = int(now) - int(now) % DAY
    return DAY, [today - (days - 1 - i) * DAY for i in range(days)]


def flows_enabled(root):
    return root.findtext('OPNsense/Netflow/collect/enable') == '1' and bool(root.findtext('OPNsense/Netflow/capture/interfaces'))


def slot_of(stamp, step):
    try:
        t = calendar.timegm(time.strptime(str(stamp)[:19], '%Y-%m-%d %H:%M:%S'))
    except ValueError:
        return None
    return t - t % step


def flow_rows(step, start, addrs=None):
    path = '%s/src_addr_%06d.sqlite' % (NETFLOW_DIR, step)
    if not os.path.isfile(path):
        return []
    db = None
    try:
        db = sqlite3.connect('file:%s?mode=ro' % path, uri=True, timeout=8)
        return db.execute(
            'select cast(mtime as text), "if", src_addr, direction, sum(octets) from timeserie '
            'where mtime >= ? %s group by mtime, "if", src_addr, direction' % ('' if addrs is None else 'and src_addr in (%s)' % ','.join('?' * len(addrs))),
            [time.strftime('%Y-%m-%d %H:%M:%S', time.gmtime(start))] + list(addrs or [])).fetchall()
    except sqlite3.Error:
        return []
    finally:
        if db is not None:
            db.close()


def outside(dev, wans):
    return dev in wans or str(dev) in ('0', '-1', 'None') or str(dev).startswith('lo')


def collect(root, step, slots, limit=TOP_HOSTS):
    out = {'down': [0] * len(slots), 'up': [0] * len(slots), 'hosts': []}
    wans, out['nat'] = wan_devices(root)
    own = own_addresses()
    owners, known = address_owners()
    index = {t: i for i, t in enumerate(slots)}
    hosts = {}
    good = {}
    for stamp, dev, addr, direction, octets in flow_rows(step, slots[0]):
        addr = addr.decode() if isinstance(addr, bytes) else str(addr or '')
        if outside(dev, wans):
            continue
        if addr not in good:
            good[addr] = usable(addr, own)
        if not good[addr]:
            continue
        i = index.get(slot_of(stamp, step))
        if i is None:
            continue
        mac = owners.get(addr.lower(), '')
        h = hosts.setdefault(mac or addr, {'mac': mac, 'addrs': {}, 'intf': str(dev), 'down': [0] * len(slots), 'up': [0] * len(slots)})
        n = int(octets or 0)
        h['addrs'][addr] = h['addrs'].get(addr, 0) + n
        side = 'up' if direction == 'in' else 'down'
        h[side][i] += n
        out[side][i] += n
    names = monitor.leases()
    ifn = monitor.iface_names()
    ranked = sorted(hosts.values(), key=lambda h: sum(h['down']) + sum(h['up']), reverse=True)
    for h in ranked[:limit]:
        d = known.get(h['mac']) if isinstance(known.get(h['mac']), dict) else {}
        addrs = sorted(h['addrs'], key=lambda a: (':' in a, -h['addrs'][a]))
        out['hosts'].append({'ip': addrs[0], 'more': addrs[1:5], 'mac': h['mac'], 'name': d.get('label') or names.get(h['mac']) or d.get('name') or '',
                             'vendor': d.get('vendor') or '', 'intf': ifn.get(h['intf'], h['intf']), 'down': h['down'], 'up': h['up']})
    out['count'] = len(ranked)
    return out


def usage(kind):
    now = int(time.time())
    root = config()
    enabled = flows_enabled(root)
    step, slots = window(kind, now)
    out = {'now': now, 'enabled': enabled, 'range': kind, 'step': step, 'slots': slots,
           'down': [0] * len(slots), 'up': [0] * len(slots), 'hosts': [], 'count': 0}
    if enabled:
        out.update(collect(root, step, slots))
    return out


def tail_lines(path, budget):
    with open(path, 'rb') as fh:
        fh.seek(0, os.SEEK_END)
        pos = fh.tell()
        rest = b''
        while pos > 0 and budget > 0:
            size = min(1 << 20, pos)
            pos -= size
            budget -= size
            fh.seek(pos)
            parts = (fh.read(size) + rest).split(b'\n')
            rest = parts[0]
            for line in reversed(parts[1:]):
                yield line
        if pos == 0 and rest:
            yield rest


def log_order(path):
    ext = path.rsplit('.', 1)[-1]
    return int(ext) if ext.isdigit() else -1


def remote_side(record):
    src = str(record.get('src_ip') or '')
    dst = str(record.get('dest_ip') or '')
    if geomap.public(src):
        return src, dst, 'in'
    if geomap.public(dst):
        return dst, src, 'out'
    return src, dst, 'local'


def ids_events(since):
    events = []
    budget = EVE_BUDGET
    for path in sorted((p for p in glob.glob(EVE + '*') if p == EVE or p.rsplit('.', 1)[-1].isdigit()), key=log_order):
        try:
            if os.path.getmtime(path) < since:
                break
            if budget <= 0:
                return events, events[-1]['t'] if events else None
            for line in tail_lines(path, budget):
                if b'"alert"' not in line:
                    continue
                try:
                    r = json.loads(line)
                    t = int(datetime.strptime(r['timestamp'], '%Y-%m-%dT%H:%M:%S.%f%z').timestamp())
                    a = r['alert']
                    if r.get('event_type') != 'alert' or not isinstance(a, dict):
                        continue
                    sev = min(3, max(1, int(a.get('severity') or 3)))
                except (ValueError, KeyError, TypeError):
                    continue
                if t < since:
                    return events, None
                ip, local, way = remote_side(r)
                port = r.get('dest_port')
                events.append({'t': t, 'src': 'ids', 'sev': sev, 'ip': ip, 'local': local, 'way': way, 'port': port if isinstance(port, int) else None,
                               'proto': str(r.get('proto') or ''), 'text': str(a.get('signature') or '')[:200], 'cat': str(a.get('category') or '')[:120],
                               'blocked': a.get('action') == 'blocked'})
            budget -= os.path.getsize(path)
            if budget < 0:
                return events, events[-1]['t'] if events else None
        except OSError:
            continue
    return events, None


def parse_iso(value):
    m = re.match(r'^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.\d+)?(Z|[+-]\d\d:?\d\d)?$', str(value or ''))
    if not m:
        return None
    zone = m.group(2) or 'Z'
    return int(datetime.strptime(m.group(1) + ('+0000' if zone == 'Z' else zone.replace(':', '')), '%Y-%m-%dT%H:%M:%S%z').timestamp())


def crowdsec_events(since):
    hours = max(1, (int(time.time()) - since + 3599) // 3600)
    data = run_json([CSCLI, 'alerts', 'list', '--since', '%dh' % hours, '-l', '1000', '-o', 'json'], 25)
    events = []
    bans = set()
    for a in data if isinstance(data, list) else []:
        if not isinstance(a, dict):
            continue
        t = parse_iso(a.get('created_at') or a.get('start_at'))
        src = a.get('source') if isinstance(a.get('source'), dict) else {}
        decisions = [d for d in a.get('decisions') or [] if isinstance(d, dict)]
        for d in decisions:
            if d.get('type') == 'ban' and not str(d.get('duration') or '-').startswith('-'):
                bans.add(str(d.get('value') or ''))
        if t is None or t < since:
            continue
        events.append({'t': t, 'src': 'cs', 'sev': 0, 'ip': str(src.get('ip') or src.get('value') or ''), 'local': '', 'way': 'in', 'port': None, 'proto': '',
                       'text': str(a.get('scenario') or '')[:200], 'cat': str(src.get('as_name') or '')[:120], 'cc': str(src.get('cn') or '')[:2].upper(),
                       'blocked': bool(decisions)})
    return events, len(bans), isinstance(data, list) or data is None


def summarise(events, now, span, count):
    step = span // count
    end = now - now % 3600 + 3600
    start = end - span
    slots = [[0, 0, 0, 0] for _ in range(count)]
    total = [0, 0, 0, 0]
    hosts = {}
    rules = {}
    countries = {}
    blocked = 0
    for e in events:
        if e['t'] < start or e['t'] >= end:
            continue
        slots[(e['t'] - start) // step][e['sev']] += 1
        total[e['sev']] += 1
        blocked += e['blocked']
        if e['ip']:
            h = hosts.setdefault(e['ip'], {'ip': e['ip'], 'cc': e.get('cc', ''), 'n': 0, 'sev': 0, 'last': 0, 'blocked': 0})
            h['n'] += 1
            if e['sev'] and (not h['sev'] or e['sev'] < h['sev']):
                h['sev'] = e['sev']
            h['last'] = max(h['last'], e['t'])
            h['blocked'] += e['blocked']
            if e.get('cc'):
                countries[e['cc']] = countries.get(e['cc'], 0) + 1
        if e['text']:
            r = rules.setdefault((e['src'], e['text']), {'text': e['text'], 'src': e['src'], 'sev': e['sev'], 'n': 0})
            r['n'] += 1

    def top(rows):
        return sorted(rows, key=lambda r: (-r['n'], r.get('sev', 0)))[:8]
    return {'start': start, 'step': step, 'slots': slots, 'total': total, 'blocked': blocked, 'sources': len(hosts), 'hosts': top(hosts.values()),
            'rules': top(rules.values()), 'countries': sorted(countries.items(), key=lambda c: -c[1])[:6]}


def locate(events):
    idx = geomap.load_index() if events else None
    places = {}
    for e in events:
        if e.get('cc'):
            continue
        if e['ip'] not in places:
            addr = geomap.public(e['ip'])
            places[e['ip']] = (geomap.lookup(idx, addr) or '') if idx and addr else ''
        e['cc'] = places[e['ip']]


def threats():
    now = int(time.time())
    cached = monitor.read_json(CACHE, {})
    if cached.get('now') and 0 <= now - cached['now'] < CACHE_TTL:
        return cached
    root = config()
    ids_on = root.findtext('OPNsense/IDS/general/enabled') == '1'
    cs_on = os.path.exists(CSCLI)
    since = now - 7 * DAY
    out = {'now': now, 'ids': {'enabled': ids_on, 'running': ids_on and os.path.exists(SURICATA_PID), 'since': None},
           'cs': {'installed': cs_on, 'ok': True, 'bans': 0}}
    events = []
    if ids_on:
        events, out['ids']['since'] = ids_events(since)
    if cs_on:
        more, out['cs']['bans'], out['cs']['ok'] = crowdsec_events(since)
        events += more
    locate(events)
    events.sort(key=lambda e: e['t'], reverse=True)
    out['r24'] = summarise(events, now, DAY, 24)
    out['r7'] = summarise(events, now, 7 * DAY, 28)
    out['recent'] = events[:12]
    try:
        os.makedirs(monitor.DB_DIR, mode=0o700, exist_ok=True)
        monitor.write_json(CACHE, out)
    except OSError:
        pass
    return out


def main():
    action = sys.argv[1] if len(sys.argv) > 1 else ''
    arg = sys.argv[2] if len(sys.argv) > 2 else ''
    if action == 'usage':
        print(json.dumps(usage(arg if arg in ('today', 'week', 'month') else 'today'), separators=(',', ':')))
    elif action == 'threats':
        print(json.dumps(threats(), separators=(',', ':')))
    else:
        print(json.dumps({'error': 'unknown action'}))


if __name__ == '__main__':
    main()
