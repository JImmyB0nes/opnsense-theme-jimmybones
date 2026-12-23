#!/usr/local/bin/python3

import array
import bisect
import glob
import ipaddress
import json
import os
import subprocess
import sys
import time

ALIAS_DIR = '/usr/local/share/GeoIP/alias'
CACHE = '/tmp/jimmybones_geomap.json'
INDEX_DIR = '/var/db/jimmybones'
READ_LOG = '/usr/local/opnsense/scripts/filter/read_log.py'
LIST_STATES = '/usr/local/opnsense/scripts/filter/list_states.py'
IPCHECK = '/tmp/jimmybones_ipcheck.json'
PREFS = os.path.join(INDEX_DIR, 'widgets.json')


def prefs():
    try:
        with open(PREFS) as fh:
            data = json.load(fh)
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def build_index(files, stamp):
    nets = {4: [], 6: []}
    for path in files:
        name = os.path.basename(path)
        cc = name[:2].upper()
        proto = 6 if name.endswith('IPv6') else 4
        try:
            with open(path) as fh:
                for line in fh:
                    line = line.strip()
                    if not line:
                        continue
                    try:
                        net = ipaddress.ip_network(line, strict=False)
                    except ValueError:
                        continue
                    lo = int(net.network_address)
                    hi = int(net.broadcast_address)
                    if proto == 6:
                        lo >>= 64
                        hi >>= 64
                    nets[proto].append((lo, hi, cc))
        except OSError:
            continue
    os.makedirs(INDEX_DIR, mode=0o700, exist_ok=True)
    idx = {}
    for proto in (4, 6):
        nets[proto].sort()
        lo = array.array('Q', (n[0] for n in nets[proto]))
        hi = array.array('Q', (n[1] for n in nets[proto]))
        cc = ''.join(n[2] for n in nets[proto])
        idx[proto] = (lo, hi, cc)
        with open('%s/geo%d.lo' % (INDEX_DIR, proto), 'wb') as fh:
            lo.tofile(fh)
        with open('%s/geo%d.hi' % (INDEX_DIR, proto), 'wb') as fh:
            hi.tofile(fh)
        with open('%s/geo%d.cc' % (INDEX_DIR, proto), 'w') as fh:
            fh.write(cc)
    with open('%s/geo.stamp' % INDEX_DIR, 'w') as fh:
        fh.write(str(stamp))
    return idx


def load_index():
    files = glob.glob('%s/??-IPv4' % ALIAS_DIR) + glob.glob('%s/??-IPv6' % ALIAS_DIR)
    if not files:
        return None
    stamp = int(max(os.path.getmtime(f) for f in files))
    try:
        with open('%s/geo.stamp' % INDEX_DIR) as fh:
            if int(fh.read().strip() or 0) != stamp:
                raise ValueError('stale')
        idx = {}
        for proto in (4, 6):
            lo = array.array('Q')
            hi = array.array('Q')
            with open('%s/geo%d.lo' % (INDEX_DIR, proto), 'rb') as fh:
                lo.frombytes(fh.read())
            with open('%s/geo%d.hi' % (INDEX_DIR, proto), 'rb') as fh:
                hi.frombytes(fh.read())
            with open('%s/geo%d.cc' % (INDEX_DIR, proto)) as fh:
                cc = fh.read()
            if len(lo) != len(hi) or len(cc) != 2 * len(lo):
                raise ValueError('broken')
            idx[proto] = (lo, hi, cc)
        return idx
    except (OSError, ValueError):
        return build_index(files, stamp)


def lookup(idx, addr):
    lo, hi, cc = idx[addr.version]
    key = int(addr) >> 64 if addr.version == 6 else int(addr)
    i = bisect.bisect_right(lo, key) - 1
    if i >= 0 and key <= hi[i]:
        return cc[2 * i:2 * i + 2]
    return None


def public(value):
    try:
        addr = ipaddress.ip_address(value or '')
    except ValueError:
        return None
    return addr if addr.is_global and not addr.is_multicast else None


def collect_flows(idx):
    try:
        out = subprocess.run([LIST_STATES, '--limit', '50000'], capture_output=True, text=True, timeout=90).stdout
        rows = json.loads(out or '{}').get('details', [])
    except (subprocess.SubprocessError, ValueError, OSError, AttributeError):
        rows = []
    found = {}
    flows = {}
    total = 0
    for row in rows:
        src = public(row.get('src_addr'))
        dst = public(row.get('dst_addr'))
        if src and not dst:
            remote, way, port, local = src, 'in', row.get('dst_port'), row.get('dst_addr')
        elif dst and not src:
            remote, way, port, local = dst, 'out', row.get('dst_port'), row.get('src_addr')
        elif dst and src:
            nat = row.get('nat_addr')
            if nat and public(nat) is None:
                remote, way, port, local = dst, 'out', row.get('dst_port'), nat
            else:
                remote, way, port, local = (dst, 'out', row.get('dst_port'), str(src)) if row.get('direction') == 'out' else (src, 'in', row.get('dst_port'), str(dst))
        else:
            continue
        key = (str(remote), way, port, row.get('proto'))
        side = found.setdefault(key, {}).setdefault(row.get('direction'), [0, 0])
        side[0] += 1
        side[1] += sum(row.get('bytes') or [0])
    for (ip, way, port, _), sides in found.items():
        count = max(s[0] for s in sides.values())
        size = max(s[1] for s in sides.values())
        remote = ipaddress.ip_address(ip)
        total += count
        cc = lookup(idx, remote) if idx else None
        if not cc:
            continue
        f = flows.setdefault(cc, {'out': 0, 'in': 0, 'bytes': 0, 'remotes': {}, 'ports': {}})
        f[way] += count
        f['bytes'] += size
        r = f['remotes'].setdefault(ip, [0, 0, way])
        r[0] += count
        r[1] += size
        if port:
            f['ports'][port] = f['ports'].get(port, 0) + count
    for f in flows.values():
        f['hosts'] = len(f['remotes'])
        f['remotes'] = [[ip, v[0], v[1], v[2]] for ip, v in sorted(f['remotes'].items(), key=lambda x: (-x[1][1], -x[1][0]))[:4]]
        f['ports'] = [p for p, _ in sorted(f['ports'].items(), key=lambda x: -x[1])[:4]]
    return flows, total


def public_ip():
    stamp = os.path.join(INDEX_DIR, 'public_ip')
    try:
        age = time.time() - os.path.getmtime(stamp)
        with open(stamp) as fh:
            raw = fh.read().strip()
        if age < 86400 and public(raw):
            return public(raw)
        if age < 3600 and not raw:
            return None
    except OSError:
        pass
    try:
        import urllib.request
        req = urllib.request.Request('https://api.ipify.org?format=json', headers={'User-Agent': 'os-theme-jimmybones'})
        with urllib.request.urlopen(req, timeout=6) as resp:
            addr = public(json.loads(resp.read().decode()).get('ip'))
    except (OSError, ValueError, AttributeError):
        addr = None
    try:
        os.makedirs(INDEX_DIR, mode=0o700, exist_ok=True)
        with open(stamp, 'w') as fh:
            fh.write(str(addr) if addr else '')
    except OSError:
        pass
    return addr


def home_country(idx):
    fixed = str(prefs().get('map_home') or '').upper()
    if len(fixed) == 2 and fixed.isalpha():
        return fixed
    if not idx:
        return None
    cands = []
    try:
        with open(IPCHECK) as fh:
            data = json.load(fh)
        for k in ('v4', 'v6'):
            info = data.get(k) or {}
            cc = str(info.get('cc') or '').upper()
            if len(cc) == 2:
                return cc
            cands.append(info.get('ip'))
    except (OSError, ValueError, AttributeError):
        pass
    try:
        out = subprocess.run(['/sbin/ifconfig', '-a'], capture_output=True, text=True, timeout=10).stdout
        for line in out.splitlines():
            parts = line.split()
            if len(parts) > 1 and parts[0] in ('inet', 'inet6'):
                cands.append(parts[1].split('%')[0])
    except (subprocess.SubprocessError, OSError):
        pass
    for c in cands:
        addr = public(c)
        if addr:
            cc = lookup(idx, addr)
            if cc:
                return cc
    addr = public_ip()
    return lookup(idx, addr) if addr else None


def main():
    if os.path.isfile(CACHE) and time.time() - os.path.getmtime(CACHE) < 60:
        with open(CACHE) as fh:
            sys.stdout.write(fh.read())
            return
    idx = load_index()
    try:
        limit = prefs().get('map_logs')
        limit = limit if isinstance(limit, int) and 100 <= limit <= 50000 else 5000
        out = subprocess.run([READ_LOG, '--limit', str(limit)], capture_output=True, text=True, timeout=90).stdout
        rows = json.loads(out or '[]')
    except (subprocess.SubprocessError, ValueError, OSError):
        rows = []
    countries = {}
    stats = {'rows': len(rows), 'public': 0, 'unknown': 0, 'first': None, 'last': None}
    for row in rows:
        src = row.get('src') or ''
        ts = row.get('__timestamp__')
        if ts:
            stats['last'] = stats['last'] or ts
            stats['first'] = ts
        try:
            addr = ipaddress.ip_address(src)
        except ValueError:
            continue
        if not addr.is_global or addr.is_multicast:
            continue
        stats['public'] += 1
        cc = lookup(idx, addr) if idx else None
        if not cc:
            stats['unknown'] += 1
            continue
        act = 'block' if row.get('action') in ('block', 'reject') else 'pass'
        c = countries.setdefault(cc, {'block': 0, 'pass': 0, 'ips': {}, 'ports': {}})
        c[act] += 1
        c['ips'][src] = c['ips'].get(src, 0) + 1
        port = row.get('dstport')
        if port:
            c['ports'][port] = c['ports'].get(port, 0) + 1
    for c in countries.values():
        c['hosts'] = len(c['ips'])
        c['ips'] = sorted(c['ips'].items(), key=lambda x: -x[1])[:3]
        c['ports'] = [p for p, _ in sorted(c['ports'].items(), key=lambda x: -x[1])[:3]]
    flows, stats['flows'] = collect_flows(idx)
    result = json.dumps({'geoip': idx is not None, 'home': home_country(idx), 'stats': stats, 'countries': countries,
                         'flows': flows, 'time': int(time.time())})
    tmp = CACHE + '.tmp'
    with open(tmp, 'w') as fh:
        fh.write(result)
    os.replace(tmp, CACHE)
    sys.stdout.write(result)


if __name__ == '__main__':
    main()
