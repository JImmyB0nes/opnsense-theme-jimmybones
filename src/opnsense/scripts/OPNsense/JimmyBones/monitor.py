#!/usr/local/bin/python3

import csv
import fcntl
import json
import os
import re
import socket
import ssl
import subprocess
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

DB_DIR = '/var/db/jimmybones'
PREFS = os.path.join(DB_DIR, 'widgets.json')
UPTIME = os.path.join(DB_DIR, 'uptime.json')
DEVICES = os.path.join(DB_DIR, 'devices.json')
OUTAGES = os.path.join(DB_DIR, 'outages.json')
LOCK = '/tmp/jimmybones_monitor.lock'
DEV_LOCK = os.path.join(DB_DIR, 'devices.lock')
STAMP = '/tmp/jimmybones_monitor.stamp'
GW_STATUS = '/usr/local/opnsense/scripts/routes/gateway_status.php'
DAY = 86400
SLOTS = 1440
MAX_DEVICES = 3000
MAX_EVENTS = 500
STALE = 90


def read_json(path, fallback):
    try:
        with open(path) as fh:
            data = json.load(fh)
        return data if isinstance(data, type(fallback)) else fallback
    except (OSError, ValueError):
        return fallback


def write_json(path, data, mode=0o600):
    tmp = path + '.tmp'
    with open(tmp, 'w') as fh:
        json.dump(data, fh, separators=(',', ':'))
    os.chmod(tmp, mode)
    os.replace(tmp, path)


def prefs():
    return read_json(PREFS, {})


def run(cmd, timeout=20):
    try:
        out = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        return out.stdout
    except (OSError, subprocess.SubprocessError):
        return ''


def ping(host):
    six = ':' in host
    cmd = ['/sbin/ping6', '-c', '1', '-X', '2', host] if six and os.path.exists('/sbin/ping6') else \
        ['/sbin/ping'] + (['-6'] if six else []) + ['-c', '1', '-t', '2', host]
    t0 = time.time()
    out = run(cmd, 6)
    m = re.search(r'time[=<]([\d.]+)\s*ms', out)
    if m:
        return round(float(m.group(1)), 2), ''
    if ' 1 packets received' in out or '1 received' in out:
        return round((time.time() - t0) * 1000, 2), ''
    return None, 'no reply'


def tcp(host, port):
    t0 = time.time()
    try:
        with socket.create_connection((host, port), timeout=3):
            return round((time.time() - t0) * 1000, 2), ''
    except socket.timeout:
        return None, 'timeout'
    except OSError as e:
        return None, (e.strerror or str(e))[:60]


def http(url):
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    req = urllib.request.Request(url, method='GET', headers={'User-Agent': 'JimmyBones-Uptime/1.0'})
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=6, context=ctx) as r:
            r.read(256)
            code = r.status
    except urllib.error.HTTPError as e:
        code = e.code
    except (urllib.error.URLError, socket.timeout, OSError, ValueError) as e:
        reason = getattr(e, 'reason', e)
        return None, str(reason)[:60] or 'error'
    ms = round((time.time() - t0) * 1000, 2)
    if code >= 500:
        return None, 'HTTP %d' % code
    return ms, ''


def check(target):
    kind = target.get('kind')
    try:
        if kind == 'tcp':
            return tcp(target['host'], int(target['port']))
        if kind == 'http':
            return http(target['url'])
        return ping(target['host'])
    except Exception as e:
        return None, str(e)[:60]


def target_key(t):
    return '%s|%s' % (t.get('kind'), t.get('url') or '%s:%s' % (t.get('host'), t.get('port') or ''))


def do_uptime(now, targets):
    db = read_json(UPTIME, {})
    old = db.get('targets') if isinstance(db.get('targets'), dict) else {}
    minute = now // 60
    results = {}
    if targets:
        with ThreadPoolExecutor(max_workers=min(10, len(targets))) as pool:
            for t, res in zip(targets, pool.map(check, targets)):
                results[target_key(t)] = res
    out = {}
    for t in targets:
        key = target_key(t)
        rec = old.get(key) if isinstance(old.get(key), dict) else {}
        ms, err = results.get(key, (None, 'skipped'))
        samples = rec.get('s') if isinstance(rec.get('s'), list) else []
        samples = [x for x in samples if isinstance(x, list) and len(x) == 2 and minute - x[0] < SLOTS]
        if samples and samples[-1][0] == minute:
            samples[-1] = [minute, ms if ms is not None else -1]
        else:
            samples.append([minute, ms if ms is not None else -1])
        events = rec.get('e') if isinstance(rec.get('e'), list) else []
        up = ms is not None
        if rec.get('up') is not None and bool(rec.get('up')) != up:
            events.append([now, 1 if up else 0, err])
        events = [e for e in events if isinstance(e, list) and now - e[0] < 30 * DAY][-50:]
        days = rec.get('d') if isinstance(rec.get('d'), dict) else {}
        dkey = time.strftime('%Y-%m-%d', time.localtime(now))
        cnt = days.get(dkey) if isinstance(days.get(dkey), list) else [0, 0]
        days[dkey] = [cnt[0] + (1 if up else 0), cnt[1] + 1]
        days = dict(sorted(days.items())[-30:])
        since = rec.get('since') if isinstance(rec.get('since'), int) else now
        if rec.get('up') is not None and bool(rec.get('up')) != up:
            since = now
        out[key] = {'up': up, 'since': since, 'err': err, 's': samples, 'e': events, 'd': days, 'first': rec.get('first', now)}
    write_json(UPTIME, {'t': now, 'targets': out})


def leases():
    names = {}
    try:
        with open('/var/db/kea/kea-leases4.csv') as fh:
            for row in csv.DictReader(fh):
                mac = (row.get('hwaddr') or '').lower()
                if mac and row.get('hostname'):
                    names[mac] = row['hostname'].rstrip('.')
    except (OSError, csv.Error):
        pass
    for path in ('/var/db/dnsmasq.leases', '/var/lib/misc/dnsmasq.leases'):
        try:
            with open(path) as fh:
                for line in fh:
                    p = line.split()
                    if len(p) >= 4 and p[3] != '*':
                        names[p[1].lower()] = p[3]
        except OSError:
            pass
    try:
        with open('/var/dhcpd/var/db/dhcpd.leases') as fh:
            text = fh.read()
        for block in re.findall(r'lease [\d.]+ \{(.*?)\}', text, re.S):
            m = re.search(r'hardware ethernet ([0-9a-f:]{17});', block)
            h = re.search(r'client-hostname "([^"]+)";', block)
            if m and h:
                names[m.group(1).lower()] = h.group(1)
    except OSError:
        pass
    return names


def vendor_db():
    try:
        sys.path.insert(0, '/usr/local/opnsense/site-python')
        from lib import OUI
        oui = OUI()
        return lambda mac: oui.get_vendor(mac, '') or ''
    except Exception:
        pass
    for path in ('/usr/local/share/nmap/nmap-mac-prefixes', '/usr/local/share/arp-scan/ieee-oui.txt'):
        try:
            db = {}
            with open(path, errors='ignore') as fh:
                for line in fh:
                    p = re.split(r'\s+', line.strip(), 1)
                    if len(p) == 2 and re.match(r'^[0-9A-Fa-f]{6}$', p[0]):
                        db[p[0].upper()] = p[1][:48]
            if db:
                return lambda mac: db.get(mac.replace(':', '')[:6].upper(), '')
        except OSError:
            continue
    return lambda mac: ''


def neighbours():
    found = {}
    out = run(['/usr/sbin/arp', '-an', '--libxo', 'json'])
    try:
        rows = json.loads(out).get('arp', {}).get('arp-cache', [])
    except (ValueError, AttributeError):
        rows = []
    for r in rows:
        mac = str(r.get('mac-address') or '').lower()
        if not re.match(r'^([0-9a-f]{2}:){5}[0-9a-f]{2}$', mac) or r.get('permanent'):
            continue
        if mac == 'ff:ff:ff:ff:ff:ff' or int(mac[:2], 16) & 1:
            continue
        found[mac] = {'ip': str(r.get('ip-address') or ''), 'intf': str(r.get('interface') or '')}
    for line in run(['/usr/sbin/ndp', '-an']).splitlines()[1:]:
        p = line.split()
        if len(p) >= 3 and re.match(r'^([0-9a-f]{1,2}:){5}[0-9a-f]{1,2}$', p[1]) and 'permanent' not in line:
            mac = ':'.join(x.zfill(2) for x in p[1].split(':'))
            ip = p[0].split('%')[0]
            if ip.lower().startswith('fe80'):
                continue
            if mac not in found:
                found[mac] = {'ip': ip, 'intf': p[2]}
            else:
                found[mac].setdefault('ip6', ip)
    return found


def iface_names():
    names = {}
    try:
        import xml.etree.ElementTree as ET
        root = ET.parse('/conf/config.xml').getroot()
        for node in root.findall('interfaces/*'):
            dev = (node.findtext('if') or '').strip()
            if dev:
                names[dev] = (node.findtext('descr') or '').strip() or node.tag.upper()
    except Exception:
        pass
    return names


def do_devices(now):
    seen = neighbours()
    if not seen:
        return
    names = leases()
    ifn = iface_names()
    with open(DEV_LOCK, 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        merge_devices(now, seen, names, ifn)


def merge_devices(now, seen, names, ifn):
    db = read_json(DEVICES, {})
    known = db.get('devices') if isinstance(db.get('devices'), dict) else {}
    first_run = not db.get('baseline')
    vendors = None
    changed = first_run
    for mac, info in seen.items():
        rec = known.get(mac)
        if not isinstance(rec, dict):
            if vendors is None:
                vendors = vendor_db()
            rec = {'first': now, 'new': not first_run, 'vendor': str(vendors(mac))[:48]}
            known[mac] = rec
            changed = True
        if 'vendor' not in rec:
            vendors = vendors or vendor_db()
            rec['vendor'] = str(vendors(mac))[:48]
        intf = ifn.get(info['intf'], info['intf'])
        name = names.get(mac, rec.get('name', ''))
        if rec.get('ip') != info['ip'] or rec.get('intf') != intf or rec.get('name', '') != name or now - rec.get('last', 0) >= 600:
            changed = True
        rec.update({'ip': info['ip'], 'intf': intf, 'name': name, 'last': now})
        if info.get('ip6'):
            rec['ip6'] = info['ip6']
        elif str(rec.get('ip6') or '').lower().startswith('fe80'):
            del rec['ip6']
    if len(known) > MAX_DEVICES:
        keep = sorted(known.items(), key=lambda kv: (bool(kv[1].get('label')), kv[1].get('last', 0)), reverse=True)[:MAX_DEVICES]
        known = dict(keep)
        changed = True
    if changed:
        write_json(DEVICES, {'baseline': db.get('baseline') or now, 'devices': known})


def gateways():
    out = run(['/usr/local/bin/php', GW_STATUS], 30)
    try:
        data = json.loads(out)
    except ValueError:
        return None
    gws = {}
    for name, g in (data.items() if isinstance(data, dict) else []):
        if not isinstance(g, dict) or g.get('monitor') in (None, '~', ''):
            continue
        st = str(g.get('status') or '')
        six = ':' in str(g.get('monitor') or '') or ':' in str(g.get('address') or '')
        gws[str(name)[:64]] = {'down': st == 'down', 'forced': st == 'force_down', 'v6': six,
                              'silent': st == 'down' and g.get('loss') in (None, '', '~')}
    return gws


def do_outages(now):
    gws = gateways()
    if gws is None:
        return
    db = read_json(OUTAGES, {})
    events = db.get('events') if isinstance(db.get('events'), list) else []
    open_ = db.get('open') if isinstance(db.get('open'), dict) else {}
    last = db.get('last') if isinstance(db.get('last'), int) else 0
    pend = db.get('pend') if isinstance(db.get('pend'), dict) else {}
    start = db.get('start') if isinstance(db.get('start'), int) else now
    if last and now - last > 300:
        events.append({'kind': 'gap', 'start': last, 'end': now})
        for key, since in list(open_.items()):
            events.append({'kind': 'net' if key == '*' else 'gw', 'gw': None if key == '*' else key, 'start': since, 'end': last})
        open_ = {}
        pend = {}
    active = {k: v for k, v in gws.items() if not v['forced']}
    waiting = {}
    for name, g in active.items():
        if g.get('silent') and name not in open_ and name not in pend:
            waiting[name] = now
            g['down'] = False
        if g['down'] and name not in open_:
            open_[name] = pend.get(name, now)
        elif not g['down'] and name in open_:
            events.append({'kind': 'gw', 'gw': name, 'start': open_.pop(name), 'end': now})
    for name in [k for k in open_ if k != '*' and k not in active]:
        events.append({'kind': 'gw', 'gw': name, 'start': open_.pop(name), 'end': now})
    v4 = [name for name, g in active.items() if not g['v6']]
    pool = v4 or list(active)
    net_down = bool(pool) and all(active[name]['down'] for name in pool)
    if net_down and '*' not in open_:
        open_['*'] = max(open_.get(name, now) for name in pool)
    elif not net_down and '*' in open_:
        events.append({'kind': 'net', 'gw': None, 'start': open_.pop('*'), 'end': now})
    events = [e for e in events if isinstance(e, dict) and now - e.get('end', now) < 90 * DAY][-MAX_EVENTS:]
    write_json(OUTAGES, {'start': start, 'last': now, 'open': open_, 'pend': waiting, 'events': events,
                         'gateways': sorted(gws.keys()), 'down': sorted(k for k, g in gws.items() if g['down'])})


def sample(force=False):
    os.makedirs(DB_DIR, mode=0o700, exist_ok=True)
    try:
        fh = open(LOCK, 'w')
        fcntl.flock(fh, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        return
    try:
        now = int(time.time())
        try:
            if not force and now - int(os.path.getmtime(STAMP)) < 50:
                return
        except OSError:
            pass
        with open(STAMP, 'w'):
            pass
        p = prefs()
        targets = p.get('up_targets') if isinstance(p.get('up_targets'), list) else []
        targets = [t for t in targets if isinstance(t, dict)][:20]
        jobs = []
        if targets:
            jobs.append(lambda: do_uptime(now, targets))
        if p.get('dev_watch', True):
            jobs.append(lambda: do_devices(now))
        if p.get('out_watch', True):
            jobs.append(lambda: do_outages(now))
        with ThreadPoolExecutor(max_workers=3) as pool:
            for f in [pool.submit(j) for j in jobs]:
                try:
                    f.result()
                except Exception:
                    pass
    finally:
        fh.close()


def fresh():
    try:
        return time.time() - os.path.getmtime(STAMP) < STALE
    except OSError:
        return False


def status_uptime():
    p = prefs()
    targets = p.get('up_targets') if isinstance(p.get('up_targets'), list) else []
    db = read_json(UPTIME, {})
    recs = db.get('targets') if isinstance(db.get('targets'), dict) else {}
    now = int(time.time())
    rows = []
    for t in [t for t in targets if isinstance(t, dict)][:20]:
        rec = recs.get(target_key(t)) or {}
        samples = rec.get('s') or []
        ok = [x[1] for x in samples if x[1] >= 0]
        days = rec.get('d') or {}
        tot = [sum(v[0] for v in days.values()), sum(v[1] for v in days.values())]
        rows.append({
            'name': t.get('name') or '', 'kind': t.get('kind'),
            'target': t.get('url') or (t.get('host', '') + (':%s' % t['port'] if t.get('port') else '')),
            'up': rec.get('up'), 'since': rec.get('since'), 'err': rec.get('err', ''),
            'ms': samples[-1][1] if samples and samples[-1][1] >= 0 else None,
            'avg': round(sum(ok) / len(ok), 2) if ok else None,
            'day': round(len(ok) / len(samples) * 100, 3) if samples else None,
            'month': round(tot[0] / tot[1] * 100, 3) if tot[1] else None,
            's': samples, 'e': (rec.get('e') or [])[-10:], 'first': rec.get('first'),
        })
    return {'now': now, 'checked': db.get('t'), 'enabled': bool(targets), 'targets': rows}


def status_devices():
    p = prefs()
    db = read_json(DEVICES, {})
    devs = db.get('devices') if isinstance(db.get('devices'), dict) else {}
    now = int(time.time())
    rows = []
    for mac, d in devs.items():
        if not isinstance(d, dict):
            continue
        if d.get('new') or now - d.get('first', 0) < 7 * DAY and d.get('first', 0) > db.get('baseline', 0):
            rows.append(dict(d, mac=mac, name=d.get('label') or d.get('name', ''), online=now - d.get('last', 0) < 900))
    rows.sort(key=lambda r: r.get('first', 0), reverse=True)
    online = sum(1 for d in devs.values() if isinstance(d, dict) and now - d.get('last', 0) < 900)
    return {'now': now, 'enabled': p.get('dev_watch', True), 'baseline': db.get('baseline'),
            'known': len(devs), 'online': online, 'new': sum(1 for r in rows if r.get('new')), 'devices': rows[:100]}


def status_outages():
    p = prefs()
    db = read_json(OUTAGES, {})
    now = int(time.time())
    events = list(db.get('events') or [])
    for key, since in (db.get('open') or {}).items():
        events.append({'kind': 'net' if key == '*' else 'gw', 'gw': None if key == '*' else key, 'start': since, 'end': None})
    return {'now': now, 'enabled': p.get('out_watch', True), 'start': db.get('start'), 'last': db.get('last'),
            'gateways': db.get('gateways') or [], 'down': db.get('down') or [], 'events': events}


def ack(mac):
    os.makedirs(DB_DIR, mode=0o700, exist_ok=True)
    with open(DEV_LOCK, 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        clear_new(mac)


def clear_new(mac):
    db = read_json(DEVICES, {})
    devs = db.get('devices') if isinstance(db.get('devices'), dict) else {}
    hit = False
    for key, d in devs.items():
        if isinstance(d, dict) and d.get('new') and (mac == 'all' or key == mac):
            d['new'] = False
            hit = True
    if hit:
        write_json(DEVICES, dict(db, devices=devs))


def main():
    action = sys.argv[1] if len(sys.argv) > 1 else ''
    arg = (sys.argv[2] if len(sys.argv) > 2 else '').strip().lower()
    if action == 'cron':
        sample()
        return
    if action == 'ack':
        if arg == 'all' or re.match(r'^([0-9a-f]{2}:){5}[0-9a-f]{2}$', arg):
            ack(arg)
        action = 'devices'
    if not fresh():
        sample()
    if action == 'uptime':
        print(json.dumps(status_uptime()))
    elif action == 'devices':
        print(json.dumps(status_devices()))
    elif action == 'outages':
        print(json.dumps(status_outages()))
    else:
        print(json.dumps({'error': 'unknown action'}))


if __name__ == '__main__':
    main()
