#!/usr/local/bin/python3

import fcntl
import glob
import ipaddress
import json
import os
import re
import sys
import time
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

sys.dont_write_bytecode = True
import geomap
import insight
import monitor

DNS_DB = '/var/unbound/data/unbound.duckdb'
SITE_PYTHON = '/usr/local/opnsense/site-python'
DNSMASQ_LEASES = '/usr/local/opnsense/scripts/dnsmasq/get_dnsmasq_leases.py'
KEA_LEASES = '/usr/local/opnsense/scripts/kea/get_kea_leases.py'
ISC_LEASES = '/var/dhcpd/var/db/dhcpd.leases'
BACKUP_DIR = '/conf/backup'
BACKUP_MARK = os.path.join(monitor.DB_DIR, 'backup.json')
CONFIGD_LOGS = '/var/log/configd/configd_*.log'
SMARTCTL = '/usr/local/sbin/smartctl'
DISK_CACHE = os.path.join(monitor.DB_DIR, 'disks.json')
DISK_TTL = 240
DAY = 86400
MAC = re.compile(r'^([0-9a-f]{2}:){5}[0-9a-f]{2}$')
REMOTES = (('Google Drive', 'system/remotebackup/GDriveEnabled'), ('Nextcloud', 'system/backup/nextcloud/enabled'), ('Git', 'system/backup/git/enabled'),
           ('SFTP', 'system/backup/sftp/enabled'), ('E-Mail', 'system/backup/mailer/Enabled'))
WEAR = re.compile(r'life|wear|endurance', re.I)


def number(value, fallback=0):
    try:
        return int(value)
    except (TypeError, ValueError):
        return fallback


def devices():
    known = monitor.read_json(monitor.DEVICES, {}).get('devices')
    return {k: v for k, v in known.items() if isinstance(v, dict)} if isinstance(known, dict) else {}


def title(mac, known, names):
    d = known.get(mac) or {}
    return d.get('label') or names.get(mac) or d.get('name') or ''


class Dns:
    def __init__(self):
        self.db = None

    def __enter__(self):
        if not os.path.isfile(DNS_DB):
            return None
        sys.path.insert(0, SITE_PYTHON)
        from duckdb_helper import DbConnection
        self.db = DbConnection(DNS_DB, read_only=True)
        got = self.db.__enter__()
        if got is None or got.connection is None or not got.table_exists('query'):
            return None
        return got.connection

    def __exit__(self, *args):
        if self.db is not None:
            self.db.__exit__(*args)


def dns_enabled(root):
    return root.findtext('OPNsense/unboundplus/general/stats') == '1' and root.findtext('OPNsense/unboundplus/general/enabled') == '1'


def dns_window(kind, now):
    if kind == 'hour':
        return 120, now - now % 120 - 29 * 120, 30
    if kind == 'week':
        shift = time.localtime(now).tm_gmtoff
        return 21600, now - (now + shift) % 21600 - 27 * 21600, 28
    return 3600, now - now % 3600 - 23 * 3600, 24


def dns_query(kind, addrs=None, limit=10, span=None):
    now = int(time.time())
    step, start, count = span or dns_window(kind, now)
    out = {'step': step, 'start': start, 'slots': [[0, 0] for _ in range(count)], 'total': 0, 'blocked': 0, 'cached': 0, 'ms': None,
           'top': [], 'denied': [], 'clients': []}
    where = 'time >= ? and time < ?'
    args = [start, start + step * count]
    if addrs is not None:
        if not addrs:
            return out
        where += ' and client in (%s)' % ','.join('?' * len(addrs))
        args += list(addrs)
    with Dns() as db:
        if db is None:
            return out
        rows = db.execute('select (time - %d) // %d as slot, count(*), sum(case when action <> 0 then 1 else 0 end), '
                          'sum(case when source = 3 then 1 else 0 end) from query where %s group by slot' % (start, step, where), args).fetchall()
        for slot, total, blocked, cached in rows:
            if 0 <= int(slot) < count:
                out['slots'][int(slot)] = [int(total) - int(blocked or 0), int(blocked or 0)]
                out['total'] += int(total)
                out['blocked'] += int(blocked or 0)
                out['cached'] += int(cached or 0)
        ms = db.execute('select avg(resolve_time_ms) from query where %s and source = 0 and action = 0' % where, args).fetchone()
        out['ms'] = round(float(ms[0]), 1) if ms and ms[0] is not None else None
        for key, test in (('top', 'action = 0'), ('denied', 'action <> 0')):
            out[key] = [[str(d or '').rstrip('.'), int(n)] for d, n in db.execute(
                'select domain, count(*) as n from query where %s and %s group by domain order by n desc, domain limit %d' % (where, test, limit), args).fetchall()]
        if addrs is None:
            out['clients'] = [[str(c or ''), int(n), int(b or 0)] for c, n, b in db.execute(
                'select client, count(*) as n, sum(case when action <> 0 then 1 else 0 end) from query where %s group by client order by n desc' % where, args).fetchall()]
    return out


def dns(kind):
    root = insight.config()
    now = int(time.time())
    if not dns_enabled(root):
        return {'enabled': False, 'range': kind}
    cache = os.path.join(monitor.DB_DIR, 'dns_%s.json' % kind)
    cached = monitor.read_json(cache, {})
    if cached.get('now') and 0 <= now - cached['now'] < 25:
        return cached
    out = dns_query(kind)
    out.update({'enabled': True, 'range': kind, 'now': now, 'filter': any(
        b.findtext('enabled') == '1' for b in root.findall('OPNsense/unboundplus/dnsbl/blocklist'))})
    owners, _ = insight.address_owners()
    known = devices()
    names = monitor.leases()
    own = insight.own_addresses() | {'127.0.0.1', '::1'}
    merged = {}
    for addr, n, blocked in out['clients']:
        self_ = addr.lower() in own
        mac = '' if self_ else owners.get(addr.lower(), '')
        c = merged.setdefault('self' if self_ else mac or addr, {'ip': addr, 'mac': mac, 'self': self_, 'name': title(mac, known, names) if mac else '', 'n': 0, 'blocked': 0})
        if ':' in c['ip'] and ':' not in addr:
            c['ip'] = addr
        c['n'] += n
        c['blocked'] += blocked
    out['count'] = len(merged)
    out['clients'] = sorted(merged.values(), key=lambda c: -c['n'])[:10]
    try:
        os.makedirs(monitor.DB_DIR, mode=0o700, exist_ok=True)
        monitor.write_json(cache, out)
    except OSError:
        pass
    return out


def iface_titles(root):
    return {node.tag: (node.findtext('descr') or '').strip() or node.tag.upper() for node in root.findall('interfaces/*')}


def networks():
    found = []
    dev = ''
    for line in monitor.run(['/sbin/ifconfig', '-f', 'inet:cidr']).splitlines():
        if line and not line[0].isspace():
            dev = line.split(':')[0]
            continue
        m = re.match(r'^\s+inet (\d+\.\d+\.\d+\.\d+/\d+)', line)
        if m:
            try:
                found.append((ipaddress.ip_network(m.group(1), strict=False), dev))
            except ValueError:
                pass
    return found


def pool(server, intf, first, last, lifetime=None):
    try:
        a, b = ipaddress.IPv4Address(first.strip()), ipaddress.IPv4Address(last.strip())
    except ValueError:
        return None
    if b < a:
        return None
    return {'server': server, 'intf': intf, 'start': str(a), 'end': str(b), 'size': int(b) - int(a) + 1, 'used': 0, 'life': lifetime}


def dhcp_pools(root):
    titles = iface_titles(root)
    by_dev = monitor.iface_names()
    nets = networks()

    def where(addr):
        for net, dev in nets:
            if addr in net:
                return by_dev.get(dev, dev)
        return ''
    found = []
    servers = []
    if root.findtext('dnsmasq/enable') == '1' and root.findall('dnsmasq/dhcp_ranges'):
        servers.append('dnsmasq')
        for r in root.findall('dnsmasq/dhcp_ranges'):
            first, last = r.findtext('start_addr') or '', r.findtext('end_addr') or ''
            if ':' in first or not last or 'static' in (r.findtext('mode') or ''):
                continue
            life = number(r.findtext('lease_time') or DAY, DAY)
            p = pool('dnsmasq', titles.get(r.findtext('interface') or '', ''), first, last, life)
            if p:
                p['intf'] = p['intf'] or where(ipaddress.ip_address(p['start']))
                found.append(p)
    if root.findtext('OPNsense/Kea/dhcp4/general/enabled') == '1':
        servers.append('kea')
        for s in root.findall('OPNsense/Kea/dhcp4/subnets/subnet4'):
            for entry in re.split(r'[\n,]+', s.findtext('pools') or ''):
                entry = entry.strip()
                try:
                    if '-' in entry:
                        first, last = entry.split('-', 1)
                    else:
                        net = ipaddress.ip_network(entry, strict=False)
                        first, last = str(net[0]), str(net[-1])
                except ValueError:
                    continue
                p = pool('kea', '', first, last)
                if p:
                    p['intf'] = where(ipaddress.ip_address(p['start'])) or s.findtext('description') or s.findtext('subnet') or ''
                    found.append(p)
    for node in root.findall('dhcpd/*'):
        if node.find('enable') is None or (node.findtext('enable') or '1') == '0':
            continue
        if 'isc' not in servers:
            servers.append('isc')
        for r in [node.find('range')] + [x.find('range') for x in node.findall('pool')]:
            p = pool('isc', titles.get(node.tag, node.tag.upper()), r.findtext('from') or '', r.findtext('to') or '') if r is not None else None
            if p:
                found.append(p)
    return servers, found


def isc_time(text, key):
    m = re.search(r'\b%s (never|epoch (\d+)|\d (\d+)/(\d+)/(\d+) (\d+):(\d+):(\d+))' % key, text)
    if not m or m.group(1) == 'never':
        return 0 if m else None
    if m.group(2):
        return int(m.group(2))
    return int(datetime(*[int(m.group(i)) for i in range(3, 9)], tzinfo=timezone.utc).timestamp())


def isc_leases():
    last = {}
    try:
        with open(ISC_LEASES, errors='replace') as fh:
            for m in re.finditer(r'^lease ([\d.]+) \{(.*?)^\}', fh.read(), re.S | re.M):
                last[m.group(1)] = m.group(2)
    except OSError:
        return []
    rows = []
    for ip, text in last.items():
        if not re.search(r'^\s*binding state active', text, re.M):
            continue
        mac = re.search(r'hardware ethernet ([0-9a-f:]{17})', text)
        host = re.search(r'client-hostname "([^"]*)"', text)
        rows.append({'ip': ip, 'mac': mac.group(1) if mac else '', 'name': host.group(1) if host else '', 'expire': isc_time(text, 'ends'),
                     'since': isc_time(text, 'starts'), 'fixed': False})
    return rows


def dhcp_leases(root, servers, pools):
    rows = []
    if 'dnsmasq' in servers:
        fixed = {m.strip().lower() for h in root.findall('dnsmasq/dhcp_hosts') + root.findall('dnsmasq/hosts') for m in (h.findtext('hwaddr') or '').split(',') if m.strip()}
        data = insight.run_json([DNSMASQ_LEASES], 20) or {}
        for r in data.get('records') or []:
            rows.append({'ip': r.get('address') or '', 'mac': str(r.get('hwaddr') or '').lower(), 'name': str(r.get('hostname') or '').strip('*'),
                         'expire': number(r.get('expire')), 'since': None, 'fixed': str(r.get('hwaddr') or '').lower() in fixed, 'server': 'dnsmasq'})
    if 'kea' in servers:
        data = insight.run_json([KEA_LEASES, '--proto', 'inet'], 30) or {}
        for r in data.get('records') or []:
            if number(r.get('state')) != 0:
                continue
            life = number(r.get('valid_lifetime'))
            end = number(r.get('expire'))
            forever = life >= 0xffffffff
            rows.append({'ip': r.get('address') or '', 'mac': str(r.get('hwaddr') or '').lower(), 'name': str(r.get('hostname') or '').rstrip('.'),
                         'expire': 0 if forever else end, 'since': end - life if life else None, 'fixed': bool(r.get('is_reserved')), 'server': 'kea'})
    if 'isc' in servers:
        fixed = {(m.findtext('mac') or '').strip().lower() for m in root.findall('dhcpd/*/staticmap')} - {''}
        rows += [dict(r, server='isc', fixed=r['mac'] in fixed) for r in isc_leases()]
    good = []
    for r in rows:
        try:
            addr = ipaddress.ip_address(r['ip'])
        except ValueError:
            continue
        r['pool'] = None
        if addr.version == 4:
            for i, p in enumerate(pools):
                if p['server'] == r['server'] and ipaddress.ip_address(p['start']) <= addr <= ipaddress.ip_address(p['end']):
                    r['pool'] = i
                    if r['since'] is None and r['expire'] and p['life']:
                        r['since'] = r['expire'] - p['life']
                    break
        good.append(r)
    return good


def dhcp():
    now = int(time.time())
    root = insight.config()
    servers, pools = dhcp_pools(root)
    out = {'now': now, 'servers': servers, 'pools': pools, 'active': 0, 'fixed': 0, 'v6': 0, 'free': 0, 'recent': [], 'ending': []}
    if not servers:
        return out
    known = devices()
    rows = [r for r in dhcp_leases(root, servers, pools) if not r['expire'] or r['expire'] > now]
    for r in rows:
        if ':' in r['ip']:
            out['v6'] += 1
            continue
        out['active'] += 1
        out['fixed'] += r['fixed']
        if r['pool'] is not None:
            pools[r['pool']]['used'] += 1
        d = known.get(r['mac']) or {}
        r['name'] = d.get('label') or r['name'] or d.get('name') or ''
        r['vendor'] = d.get('vendor') or ''
        r['intf'] = pools[r['pool']]['intf'] if r['pool'] is not None else d.get('intf') or ''
    out['free'] = sum(max(0, p['size'] - p['used']) for p in pools)
    v4 = [r for r in rows if ':' not in r['ip']]

    def brief(items):
        return [{k: r.get(k) for k in ('ip', 'mac', 'name', 'vendor', 'intf', 'expire', 'since', 'fixed')} for r in items[:8]]
    out['recent'] = brief(sorted((r for r in v4 if r['since'] and r['since'] <= now + 60), key=lambda r: -r['since']))
    out['ending'] = brief(sorted((r for r in v4 if r['expire']), key=lambda r: r['expire']))
    return out


def stamp_of(path):
    m = re.match(r'^config-(\d+(?:\.\d+)?)(?:_\d+)?\.xml$', os.path.basename(path))
    return float(m.group(1)) if m else None


def parse_file(path):
    try:
        return ET.parse(path).getroot()
    except (OSError, ET.ParseError):
        return None


def sections(root):
    found = {}
    for node in root:
        if node.tag == 'OPNsense':
            for sub in node:
                found[sub.tag] = found.get(sub.tag, '') + ET.tostring(sub, encoding='unicode').strip()
        elif node.tag not in ('revision', 'version'):
            found[node.tag] = found.get(node.tag, '') + ET.tostring(node, encoding='unicode').strip()
    return found


def remote_runs():
    runs = []
    for path in sorted(glob.glob(CONFIGD_LOGS), reverse=True)[:10]:
        begun = {}
        found = []
        try:
            with open(path, errors='replace') as fh:
                for line in fh:
                    start = 'erforming remote backup' in line
                    if not start and 'remote_backup.php' not in line:
                        continue
                    when = re.search(r'\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:?\d\d)', line)
                    key = re.search(r'\[([0-9a-f]{8}-[0-9a-f-]{27})\]', line)
                    at = insight.parse_iso(when.group(0)) if when else None
                    key = key.group(1) if key else ''
                    if start and at:
                        begun[key] = {'t': at, 'ok': True}
                        found.append(begun[key])
                    elif not start and re.search(r'fail|non-zero|error', line, re.I) and key in begun:
                        begun[key]['ok'] = False
        except OSError:
            continue
        runs += found
        if runs:
            break
    return max(runs, key=lambda r: r['t']) if runs else None


def backup():
    now = int(time.time())
    root = insight.config()
    files = sorted(((stamp_of(p), p) for p in glob.glob(BACKUP_DIR + '/config-*.xml') if stamp_of(p)), reverse=True)
    remotes = [name for name, path in REMOTES if (root.findtext(path) or '0') not in ('', '0')]
    run = remote_runs() if remotes else None
    mark = number(monitor.read_json(BACKUP_MARK, {}).get('t')) or None
    revision = root.find('revision')
    changed = float((revision.findtext('time') if revision is not None else '') or 0)
    good = [t for t in (mark, run['t'] if run and run['ok'] else None) if t]
    last = max(good) if good else None
    out = {'now': now, 'changed': int(changed), 'count': len(files), 'oldest': int(files[-1][0]) if files else None, 'remotes': remotes, 'run': run,
           'mark': mark, 'last': last, 'pending': 0, 'more': False, 'areas': [], 'items': []}
    for stamp, path in files[:8]:
        node = parse_file(path)
        rev = node.find('revision') if node is not None else None
        if rev is not None:
            out['items'].append({'t': int(stamp), 'user': re.sub(r'@.*$', '', rev.findtext('username') or ''), 'text': (rev.findtext('description') or '')[:200],
                                 'id': os.path.basename(path)})
    if last:
        out['pending'] = sum(1 for stamp, _ in files if stamp > last + 1)
        before = next((path for stamp, path in files if stamp <= last + 1), None)
        out['more'] = before is None and bool(files)
        old = parse_file(before) if before and out['pending'] else None
        if old is not None:
            a, b = sections(old), sections(root)
            out['areas'] = sorted((k for k in set(a) | set(b) if a.get(k) != b.get(k)), key=str.lower)[:12]
    return out


def backup_mark():
    os.makedirs(monitor.DB_DIR, mode=0o700, exist_ok=True)
    monitor.write_json(BACKUP_MARK, {'t': int(time.time())})
    return backup()


def attribute(table, *ids):
    for wanted in ids:
        for a in table:
            if a.get('id') == wanted:
                return a
    return None


def raw(attr):
    value = (attr or {}).get('raw') or {}
    return number(value.get('value'), None) if attr else None


def ata_wear(data, table):
    if isinstance(data.get('endurance_used'), dict):
        return number(data['endurance_used'].get('current_percent'), None)
    for page in (data.get('ata_device_statistics') or {}).get('pages') or []:
        for row in page.get('table') or []:
            if 'Percentage Used Endurance' in str(row.get('name')) and (row.get('flags') or {}).get('valid', True):
                return number(row.get('value'), None)
    for wanted in (231, 202, 233, 177, 169, 173):
        a = attribute(table, wanted)
        if a and WEAR.search(str(a.get('name'))) and 0 <= number(a.get('value'), -1) <= 100:
            return 100 - number(a.get('value'))
    return None


def ata_written(data, table):
    block = number(data.get('logical_block_size'), 512) or 512
    for page in (data.get('ata_device_statistics') or {}).get('pages') or []:
        for row in page.get('table') or []:
            if row.get('name') == 'Logical Sectors Written' and (row.get('flags') or {}).get('valid', True):
                return number(row.get('value')) * block
    a = attribute(table, 241)
    n = raw(a)
    if n is None:
        return None
    name = str(a.get('name'))
    if '32MiB' in name:
        return n * 32 * 1024 * 1024
    if 'GiB' in name or 'GB' in name:
        return n * 1024 ** 3
    return n * block if 'LBA' in name else None


def disk(dev):
    path = '/dev/' + ('nvme' + dev[3:] if re.match(r'^(nda|nvd)\d+$', dev) else dev)
    data = insight.run_json([SMARTCTL, '-j', '-n', 'standby', '-a', '-l', 'devstat', path], 25)
    data = data if isinstance(data, dict) else {}
    row = {'dev': dev, 'model': str(data.get('model_name') or data.get('scsi_model_name') or data.get('product') or ''), 'serial': str(data.get('serial_number') or ''),
           'size': number((data.get('user_capacity') or {}).get('bytes')) or None, 'ok': (data.get('smart_status') or {}).get('passed'),
           'temp': (data.get('temperature') or {}).get('current'), 'hours': (data.get('power_on_time') or {}).get('hours'), 'cycles': data.get('power_cycle_count'),
           'wear': None, 'written': None, 'issues': [], 'kind': 'nvme' if (data.get('device') or {}).get('protocol') == 'NVMe' else 'ssd' if data.get('rotation_rate') == 0 else
           'hdd' if data.get('rotation_rate') else ''}
    log = data.get('nvme_smart_health_information_log')
    if isinstance(log, dict):
        row['wear'] = number(log.get('percentage_used'), None)
        row['written'] = number(log.get('data_units_written')) * 512000 or None
        row['size'] = row['size'] or number(data.get('nvme_total_capacity')) or None
        if number(log.get('media_errors')):
            row['issues'].append(['media', number(log.get('media_errors'))])
        spare, floor = log.get('available_spare'), log.get('available_spare_threshold')
        if isinstance(spare, int) and isinstance(floor, int) and spare <= floor:
            row['issues'].append(['spare', spare])
        if number(log.get('critical_warning')):
            row['issues'].append(['warning', number(log.get('critical_warning'))])
    else:
        table = (data.get('ata_smart_attributes') or {}).get('table') or []
        row['wear'] = ata_wear(data, table)
        row['written'] = ata_written(data, table)
        for key, wanted in (('realloc', 5), ('pending', 197), ('uncorrect', 198)):
            n = raw(attribute(table, wanted))
            if n:
                row['issues'].append([key, n])
        if any(a.get('when_failed') == 'now' for a in table):
            row['issues'].append(['failing', 1])
    row['smart'] = row['ok'] is not None or row['temp'] is not None
    return row


def volumes():
    rows = []
    for line in monitor.run(['/sbin/zpool', 'list', '-Hp', '-o', 'name,size,allocated,health']).splitlines():
        p = line.split('\t')
        if len(p) == 4 and number(p[1]):
            rows.append({'name': p[0], 'size': number(p[1]), 'used': number(p[2]), 'state': p[3], 'kind': 'zfs'})
    for line in monitor.run(['/bin/df', '-k', '-t', 'ufs']).splitlines()[1:]:
        p = line.split()
        if len(p) >= 6 and number(p[1]):
            rows.append({'name': p[5], 'size': (number(p[2]) + max(0, number(p[3]))) * 1024, 'used': number(p[2]) * 1024, 'state': '', 'kind': 'ufs'})
    return rows


def disks():
    now = int(time.time())
    cached = monitor.read_json(DISK_CACHE, {})
    has = os.path.exists(SMARTCTL)
    if cached.get('now') and 0 <= now - cached['now'] < DISK_TTL and cached.get('tool') == has:
        return cached
    names = sorted(d for d in monitor.run(['/sbin/sysctl', '-n', 'kern.disks']).split() if not re.match(r'^(cd|md|fd)\d', d))
    rows = []
    if has and names:
        with ThreadPoolExecutor(max_workers=4) as jobs:
            rows = list(jobs.map(disk, names[:16]))
    out = {'now': now, 'tool': has, 'names': names, 'disks': rows, 'volumes': volumes()}
    try:
        os.makedirs(monitor.DB_DIR, mode=0o700, exist_ok=True)
        monitor.write_json(DISK_CACHE, out)
    except OSError:
        pass
    return out


def device_list():
    now = int(time.time())
    known = devices()
    live = monitor.neighbours()
    names = monitor.leases()
    ifn = monitor.iface_names()
    vendors = None
    rows = []
    for mac in set(known) | set(live):
        d = known.get(mac) or {}
        n = live.get(mac) or {}
        vendor = d.get('vendor')
        if vendor is None:
            vendors = vendors or monitor.vendor_db()
            vendor = str(vendors(mac))[:48]
        rows.append({'mac': mac, 'ip': n.get('ip') or d.get('ip') or '', 'ip6': n.get('ip6') or d.get('ip6') or '', 'label': d.get('label') or '',
                     'name': names.get(mac) or d.get('name') or '', 'vendor': vendor, 'intf': ifn.get(n.get('intf'), n.get('intf')) or d.get('intf') or '',
                     'first': d.get('first'), 'last': now if mac in live else d.get('last'), 'new': bool(d.get('new')),
                     'online': mac in live or now - number(d.get('last')) < 900})
    return {'now': now, 'devices': rows}


def flows_of(addrs, step, slots, wans):
    marks = {t: i for i, t in enumerate(slots)}
    down, up = [0] * len(slots), [0] * len(slots)
    for stamp, dev, _, direction, octets in insight.flow_rows(step, slots[0], sorted(addrs)):
        if insight.outside(dev, wans):
            continue
        i = marks.get(insight.slot_of(stamp, step))
        if i is not None:
            (up if direction == 'in' else down)[i] += number(octets)
    return down, up


def device_usage(root, addrs):
    if not insight.flows_enabled(root):
        return {'enabled': False}
    now = int(time.time())
    wans, _ = insight.wan_devices(root)
    out = {'enabled': True}
    for kind in ('today', 'month'):
        step, slots = insight.window(kind, now)
        down, up = flows_of(addrs, step, slots, wans)
        out[kind] = {'step': step, 'slots': slots, 'down': down, 'up': up}
    return out


def device_states(addrs):
    data = insight.run_json([geomap.LIST_STATES, '--limit', '100000'], 60)
    idx = geomap.load_index()
    seen = set()
    peers = {}
    total = 0
    for r in (data.get('details') if isinstance(data, dict) else None) or []:
        src, dst = str(r.get('src_addr') or '').lower(), str(r.get('dst_addr') or '').lower()
        out = src in addrs
        if not out and dst not in addrs:
            continue
        key = (src, r.get('src_port'), dst, r.get('dst_port'), r.get('proto'))
        if key in seen:
            continue
        seen.add(key)
        total += 1
        other = dst if out else src
        p = peers.setdefault(other, {'ip': other, 'n': 0, 'bytes': 0, 'ports': {}, 'out': 0})
        p['n'] += 1
        p['out'] += out
        p['bytes'] += sum(number(x) for x in r.get('bytes') or [])
        port = '%s/%s' % (r.get('dst_port'), r.get('proto')) if str(r.get('dst_port') or '0') != '0' else str(r.get('proto') or '')
        p['ports'][port] = p['ports'].get(port, 0) + 1
    rows = sorted(peers.values(), key=lambda p: (-p['bytes'], -p['n']))
    for p in rows[:25]:
        addr = geomap.public(p['ip'])
        p['cc'] = (geomap.lookup(idx, addr) or '') if idx and addr else ''
        p['ports'] = [k for k, _ in sorted(p['ports'].items(), key=lambda x: -x[1])[:3]]
        p['way'] = 'out' if p['out'] == p['n'] else 'in' if not p['out'] else 'both'
    return {'ok': isinstance(data, dict), 'total': total, 'peers': len(rows), 'rows': rows[:25]}


def log_time(value):
    try:
        return int(time.mktime(time.strptime(str(value)[:19], '%Y-%m-%dT%H:%M:%S')))
    except ValueError:
        return None


def device_blocks(addrs):
    limit = geomap.prefs().get('map_logs')
    limit = limit if isinstance(limit, int) and 100 <= limit <= 50000 else 5000
    rows = insight.run_json([geomap.READ_LOG, '--limit', str(limit)], 60)
    good = isinstance(rows, list)
    rows = rows if good else []
    groups = {}
    total = 0
    for r in rows:
        if r.get('action') not in ('block', 'reject'):
            continue
        src, dst = str(r.get('src') or '').lower(), str(r.get('dst') or '').lower()
        if src not in addrs and dst not in addrs:
            continue
        total += 1
        out = src in addrs
        key = (dst if out else src, r.get('dstport') or '', r.get('protoname') or '', out)
        g = groups.setdefault(key, {'ip': key[0], 'port': str(key[1]), 'proto': key[2], 'out': out, 'n': 0, 'rule': str(r.get('label') or '')[:120],
                                    'last': log_time(r.get('__timestamp__'))})
        g['n'] += 1
    return {'ok': good, 'total': total, 'since': log_time(rows[-1].get('__timestamp__')) if rows else None,
            'rows': sorted(groups.values(), key=lambda g: (-g['n'], -(g['last'] or 0)))[:20]}


def device_dns(root, addrs):
    if not dns_enabled(root):
        return {'enabled': False}
    out = dns_query('day', sorted(addrs), 12)
    out['enabled'] = True
    return out


def device(key):
    key = key.strip().lower()
    now = int(time.time())
    root = insight.config()
    owners, _ = insight.address_owners()
    if not MAC.match(key):
        try:
            key = str(ipaddress.ip_address(key))
        except ValueError:
            return {'error': 'unknown device'}
    mac = key if MAC.match(key) else owners.get(key, '')
    addrs = {a.lower() for a, m in owners.items() if mac and m == mac and not a.lower().startswith('fe80')} | (set() if MAC.match(key) else {key})
    info = next((r for r in device_list()['devices'] if mac and r['mac'] == mac), None)
    if info is None and mac:
        return {'error': 'unknown device'}
    if info is None:
        info = {'mac': '', 'ip': key, 'ip6': '', 'label': '', 'name': '', 'vendor': '', 'intf': '', 'first': None, 'last': None, 'new': False, 'online': None}
    servers, pools = dhcp_pools(root)
    jobs = {
        'usage': lambda: device_usage(root, addrs), 'states': lambda: device_states(addrs), 'blocks': lambda: device_blocks(addrs), 'dns': lambda: device_dns(root, addrs),
        'lease': lambda: next(({k: r[k] for k in ('ip', 'expire', 'since', 'fixed', 'server')} for r in dhcp_leases(root, servers, pools)
                               if (mac and r['mac'] == mac or r['ip'] in addrs) and ':' not in r['ip'] and (not r['expire'] or r['expire'] > now)), None)
    }
    out = {'now': now, 'info': info, 'addrs': sorted(addrs, key=lambda a: (':' in a, a))}
    with ThreadPoolExecutor(max_workers=5) as workers:
        for name, job in {k: workers.submit(j) for k, j in jobs.items()}.items():
            try:
                out[name] = job.result()
            except Exception:
                out[name] = {'failed': True}
    return out


def rename(mac, label):
    mac = mac.strip().lower()
    try:
        label = bytes.fromhex(label).decode('utf-8')
    except ValueError:
        return {'status': 'failed'}
    label = re.sub(r'[\x00-\x1f\x7f]+', ' ', label).strip()[:64]
    if not MAC.match(mac):
        return {'status': 'failed'}
    os.makedirs(monitor.DB_DIR, mode=0o700, exist_ok=True)
    with open(monitor.DEV_LOCK, 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        db = monitor.read_json(monitor.DEVICES, {})
        known = db.get('devices') if isinstance(db.get('devices'), dict) else {}
        d = known.get(mac)
        if not isinstance(d, dict):
            now = int(time.time())
            d = {'first': now, 'last': now, 'new': False}
        d.pop('label', None)
        if label:
            d['label'] = label
        known[mac] = d
        monitor.write_json(monitor.DEVICES, dict(db, devices=known))
    for path in glob.glob(os.path.join(monitor.DB_DIR, 'dns_*.json')):
        try:
            os.remove(path)
        except OSError:
            pass
    return {'status': 'ok', 'label': label}


def main():
    action, one, two = (sys.argv[1:] + ['', '', ''])[:3]
    jobs = {'dns': lambda: dns(one if one in ('hour', 'day', 'week') else 'day'), 'dhcp': dhcp, 'backup': backup, 'backupmark': backup_mark, 'disks': disks,
            'devices': device_list, 'device': lambda: device(one), 'rename': lambda: rename(one, two)}
    try:
        out = jobs[action]() if action in jobs else {'error': 'unknown action'}
    except Exception as e:
        out = {'error': type(e).__name__}
    print(json.dumps(out, separators=(',', ':')))


if __name__ == '__main__':
    main()
