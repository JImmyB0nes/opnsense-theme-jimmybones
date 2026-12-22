#!/usr/local/bin/python3

import json
import os
import re
import shutil
import subprocess
import sys
import time

DB_DIR = '/var/db/jimmybones'
HISTORY = os.path.join(DB_DIR, 'speedtest.json')
STATE = '/tmp/jimmybones_speedtest.state'
KEEP = 96
TIMEOUT = 150
PATHS = ['/usr/local/bin/speedtest', '/usr/local/bin/speedtest-cli']
PREFS = os.path.join(DB_DIR, 'widgets.json')


def prefs():
    data = read_json(PREFS, {})
    return data if isinstance(data, dict) else {}


def find_cli():
    for path in PATHS + [shutil.which('speedtest') or '', shutil.which('speedtest-cli') or '']:
        if not path or not os.access(path, os.X_OK):
            continue
        try:
            out = subprocess.run([path, '--version'], capture_output=True, text=True, timeout=15)
        except (OSError, subprocess.SubprocessError):
            continue
        text = (out.stdout or '') + (out.stderr or '')
        m = re.search(r'Speedtest by Ookla\s+([\w.\-]+)', text)
        if m:
            return {'path': path, 'kind': 'ookla', 'version': m.group(1)}
        m = re.search(r'speedtest-cli\s+([\w.\-]+)', text)
        if m:
            return {'path': path, 'kind': 'python', 'version': m.group(1)}
    return None


def read_json(path, fallback):
    try:
        with open(path) as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return fallback


def write_json(path, data, mode=0o644):
    tmp = path + '.tmp'
    with open(tmp, 'w') as fh:
        json.dump(data, fh)
    os.chmod(tmp, mode)
    os.replace(tmp, path)


def alive(pid):
    try:
        os.kill(int(pid), 0)
        return True
    except (OSError, ValueError, TypeError):
        return False


def state():
    st = read_json(STATE, {})
    if not isinstance(st, dict):
        st = {}
    if st.get('running') and (not alive(st.get('pid')) or time.time() - st.get('started', 0) > TIMEOUT + 30):
        st['running'] = False
        st.setdefault('error', 'interrupted')
    return st


def num(v, scale=1.0, nd=2):
    try:
        return round(float(v) * scale, nd)
    except (TypeError, ValueError):
        return None


def parse_ookla(d):
    srv = d.get('server') or {}
    ping = d.get('ping') or {}
    down = d.get('download') or {}
    up = d.get('upload') or {}
    iface = d.get('interface') or {}
    res = d.get('result') or {}
    return {
        'down': num(down.get('bandwidth'), 8 / 1e6),
        'up': num(up.get('bandwidth'), 8 / 1e6),
        'ping': num(ping.get('latency')),
        'jitter': num(ping.get('jitter')),
        'loss': num(d.get('packetLoss')),
        'dlat': num((down.get('latency') or {}).get('iqm')),
        'ulat': num((up.get('latency') or {}).get('iqm')),
        'dbytes': down.get('bytes'),
        'ubytes': up.get('bytes'),
        'isp': str(d.get('isp') or '')[:80],
        'ip': str(iface.get('externalIp') or '')[:64],
        'server': {
            'id': srv.get('id'),
            'name': str(srv.get('name') or '')[:80],
            'loc': str(srv.get('location') or '')[:80],
            'country': str(srv.get('country') or '')[:60],
            'host': str(srv.get('host') or '')[:120],
        },
        'url': str(res.get('url') or '')[:200],
    }


def parse_python(d):
    srv = d.get('server') or {}
    cli = d.get('client') or {}
    return {
        'down': num(d.get('download'), 1 / 1e6),
        'up': num(d.get('upload'), 1 / 1e6),
        'ping': num(d.get('ping')),
        'jitter': None,
        'loss': None,
        'dlat': None,
        'ulat': None,
        'dbytes': d.get('bytes_received'),
        'ubytes': d.get('bytes_sent'),
        'isp': str(cli.get('isp') or '')[:80],
        'ip': str(cli.get('ip') or '')[:64],
        'server': {
            'id': srv.get('id'),
            'name': str(srv.get('sponsor') or '')[:80],
            'loc': str(srv.get('name') or '')[:80],
            'country': str(srv.get('country') or '')[:60],
            'host': str(srv.get('host') or '')[:120],
        },
        'url': str(d.get('share') or '')[:200],
    }


def worker(server):
    os.makedirs(DB_DIR, mode=0o755, exist_ok=True)
    cli = find_cli()
    st = {'running': True, 'pid': os.getpid(), 'started': int(time.time())}
    write_json(STATE, st)
    rec, err = None, ''
    if not cli:
        err = 'not installed'
    else:
        if cli['kind'] == 'ookla':
            cmd = [cli['path'], '--accept-license', '--accept-gdpr', '-f', 'json', '-p', 'no']
            if server:
                cmd += ['-s', server]
        else:
            cmd = [cli['path'], '--json', '--secure']
            if server:
                cmd += ['--server', server]
        try:
            env = dict(os.environ, HOME=DB_DIR)
            out = subprocess.run(cmd, capture_output=True, text=True, timeout=TIMEOUT, env=env)
            text = out.stdout.strip()
            data = None
            for line in text.splitlines()[::-1]:
                try:
                    cand = json.loads(line)
                except ValueError:
                    continue
                if isinstance(cand, dict) and (cand.get('type') in (None, 'result')):
                    data = cand
                    break
            if data is None:
                msg = (out.stderr or text).strip().splitlines()
                err = re.sub(r'^(\[[^\]]*\]\s*)+', '', msg[-1] if msg else 'no result')[:200]
            else:
                rec = parse_ookla(data) if cli['kind'] == 'ookla' else parse_python(data)
                if rec['down'] is None and rec['up'] is None:
                    rec, err = None, str(data.get('error') or 'no result')[:200]
        except subprocess.TimeoutExpired:
            err = 'timeout'
        except OSError as e:
            err = str(e)[:200]
    if rec:
        rec['t'] = int(time.time())
        rec['cli'] = cli['kind']
        hist = read_json(HISTORY, [])
        hist = [h for h in hist if isinstance(h, dict)] if isinstance(hist, list) else []
        hist.append(rec)
        keep = prefs().get('st_keep')
        keep = keep if isinstance(keep, int) and 10 <= keep <= 500 else KEEP
        write_json(HISTORY, hist[-keep:])
    write_json(STATE, {'running': False, 'started': st['started'], 'finished': int(time.time()), 'error': err})


def start(server):
    st = state()
    if st.get('running'):
        return
    proc = subprocess.Popen(
        [sys.executable, os.path.abspath(__file__), 'worker', server],
        stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        start_new_session=True, close_fds=True
    )
    write_json(STATE, {'running': True, 'pid': proc.pid, 'started': int(time.time())})


def status():
    cli = find_cli()
    st = state()
    hist = read_json(HISTORY, [])
    hist = [h for h in hist if isinstance(h, dict)] if isinstance(hist, list) else []
    return {
        'installed': bool(cli),
        'cli': cli['kind'] if cli else None,
        'version': cli['version'] if cli else None,
        'running': bool(st.get('running')),
        'started': st.get('started'),
        'finished': st.get('finished'),
        'error': st.get('error') or '',
        'now': int(time.time()),
        'history': hist,
    }


def main():
    action = sys.argv[1] if len(sys.argv) > 1 else 'status'
    server = re.sub(r'\D', '', sys.argv[2] if len(sys.argv) > 2 else '')[:10]
    if not server:
        server = re.sub(r'\D', '', str(prefs().get('st_server') or ''))[:10]
    if action == 'worker':
        worker(server)
        return
    if action == 'cron':
        if not state().get('running') and find_cli():
            worker(server)
        return
    if action == 'run':
        start(server)
    print(json.dumps(status()))


if __name__ == '__main__':
    main()
