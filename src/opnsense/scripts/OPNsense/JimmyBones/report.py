#!/usr/local/bin/python3

import base64
import calendar
import fcntl
import html
import json
import os
import re
import smtplib
import ssl
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta
from email.message import EmailMessage
from email.utils import formatdate, make_msgid

sys.dont_write_bytecode = True
import details
import insight
import monitor
import speedtest

CACHE = os.path.join(monitor.DB_DIR, 'report.json')
MAIL_STATE = os.path.join(monitor.DB_DIR, 'report_mail.json')
MAIL_LOCK = os.path.join(monitor.DB_DIR, 'report_mail.lock')
CACHE_TTL = 600
DAY = 86400
WEEKDAYS = ('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun')
ADDRESS = re.compile(r'^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+$')


def midnight(day):
    return int(time.mktime((day.year, day.month, day.day, 0, 0, 0, 0, 0, -1)))


def period(now):
    today = datetime.fromtimestamp(now).date()
    dates = [today - timedelta(days=n) for n in range(14, -1, -1)]
    return dates, [midnight(d) for d in dates]


def day_of(edges, t):
    for i in range(len(edges) - 1):
        if edges[i] <= t < edges[i + 1]:
            return i
    return None


def usage(root, dates):
    if not insight.flows_enabled(root):
        return {'enabled': False}
    slots = [calendar.timegm(d.timetuple()) for d in dates[:14]]
    data = insight.collect(root, DAY, slots, 200)
    totals = [d + u for d, u in zip(data['down'], data['up'])]
    known = all(totals[:7])
    out = {'enabled': True, 'nat': data['nat'], 'down': data['down'][7:], 'up': data['up'][7:], 'hosts': [],
           'prev': sum(totals[:7]) if known else None}
    for h in data['hosts']:
        row = dict(h, down=sum(h['down'][7:]), up=sum(h['up'][7:]), prev=sum(h['down'][:7]) + sum(h['up'][:7]) if known else None)
        if row['down'] + row['up']:
            out['hosts'].append(row)
    return out


def top_week(root, dates):
    out = usage(root, dates)
    if out.get('hosts'):
        out['hosts'].sort(key=lambda h: h['down'] + h['up'], reverse=True)
        out['hosts'] = out['hosts'][:8]
    return out


def overlap(event, start, end):
    return max(0, min(event['end'], end) - max(event['start'], start))


def outage_sum(events, first, last, start, end):
    nets = [e for e in events if e['kind'] == 'net' and overlap(e, start, end)]
    gaps = sum(overlap(e, start, end) for e in events if e['kind'] == 'gap')
    down = sum(overlap(e, start, end) for e in nets)
    seen = max(0, min(end, last) - max(start, first) - gaps)
    return {'n': len(nets), 'secs': down, 'longest': max([overlap(e, start, end) for e in nets] or [0]), 'gaps': gaps,
            'avail': round(100 * (1 - min(1, down / seen)), 4) if seen else None}


def outages(edges):
    data = monitor.status_outages()
    start, end = edges[7], edges[14]
    first = data['start']
    last = data['last'] or 0
    if not data['enabled'] or not first:
        return {'enabled': bool(data['enabled']), 'ready': False}
    events = [dict(e, end=e['end'] or data['now']) for e in data['events'] if isinstance(e, dict) and e.get('start')]
    out = outage_sum(events, first, last, start, end)
    out.update({'enabled': True, 'ready': out['avail'] is not None, 'gateways': data['gateways'], 'since': first if first > start else None,
                'prev': outage_sum(events, first, last, edges[0], start) if first <= edges[0] else None,
                'days': [sum(overlap(e, edges[i], edges[i + 1]) for e in events if e['kind'] == 'net') for i in range(7, 14)]})
    rows = [e for e in events if e['kind'] in ('net', 'gw', 'gap') and overlap(e, start, end)]
    single = {}
    for e in rows:
        if e['kind'] == 'gw':
            g = single.setdefault(e['gw'], [0, 0])
            g[0] += 1
            g[1] += overlap(e, start, end)
    out['gw'] = [[k, v[0], v[1]] for k, v in sorted(single.items(), key=lambda x: -x[1][1])]
    rows = [{'kind': e['kind'], 'start': max(e['start'], start), 'secs': overlap(e, start, end)} for e in rows if e['kind'] != 'gw']
    out['events'] = sorted(rows, key=lambda e: e['start'], reverse=True)[:8]
    return out


def uptime(dates):
    data = monitor.status_uptime()
    recs = monitor.read_json(monitor.UPTIME, {}).get('targets')
    recs = recs if isinstance(recs, dict) else {}
    keys = [d.strftime('%Y-%m-%d') for d in dates[7:14]]
    targets = monitor.prefs().get('up_targets')
    rows = []
    for t in [t for t in targets if isinstance(t, dict)][:20] if isinstance(targets, list) else []:
        rec = recs.get(monitor.target_key(t))
        days = rec.get('d') if isinstance(rec, dict) and isinstance(rec.get('d'), dict) else {}
        hits = [days[k] for k in keys if isinstance(days.get(k), list) and len(days[k]) == 2]
        total = sum(v[1] for v in hits)
        target = t.get('url') or str(t.get('host') or '') + (':%s' % t['port'] if t.get('port') else '')
        rows.append({'name': t.get('name') or target, 'target': target, 'pct': round(100 * sum(v[0] for v in hits) / total, 3) if total else None})
    rows.sort(key=lambda r: 101 if r['pct'] is None else r['pct'])
    return {'enabled': data['enabled'], 'targets': rows}


def devices(edges):
    db = monitor.read_json(monitor.DEVICES, {})
    baseline = db.get('baseline') or 0
    names = monitor.leases()
    rows = []
    prev = 0
    known = details.devices()
    for mac, d in known.items():
        first = d.get('first') or 0
        if first <= baseline:
            continue
        if edges[7] <= first < edges[14]:
            rows.append({'mac': mac, 'name': details.title(mac, known, names), 'vendor': d.get('vendor') or '', 'ip': d.get('ip') or d.get('ip6') or '',
                         'intf': d.get('intf') or '', 'first': first})
        elif edges[0] <= first < edges[7]:
            prev += 1
    rows.sort(key=lambda r: r['first'], reverse=True)
    return {'enabled': bool(monitor.prefs().get('dev_watch', True)), 'ready': bool(baseline) and baseline < edges[14], 'known': len(known), 'n': len(rows),
            'rows': rows[:12], 'prev': prev if baseline and baseline <= edges[0] else None}


def threats(root, edges):
    start, end = edges[7], edges[14]
    ids = root.findtext('OPNsense/IDS/general/enabled') == '1'
    cs = os.path.exists(insight.CSCLI)
    out = {'enabled': ids or cs, 'ids': ids, 'cs': cs}
    if not out['enabled']:
        return out
    events = []
    out['since'] = None
    out['partial'] = False
    if ids:
        events, out['since'] = insight.ids_events(start)
    if cs:
        more, _, good = insight.crowdsec_events(start)
        events += more
        out['partial'] = not good
    events = [e for e in events if start <= e['t'] < end]
    insight.locate(events)
    s = insight.summarise(events, end - 1, 8 * DAY, 8)
    days = [[0, 0, 0, 0] for _ in range(7)]
    for e in events:
        i = day_of(edges[7:], e['t'])
        if i is not None:
            days[i][e['sev']] += 1
    out.update({'n': len(events), 'total': s['total'], 'blocked': s['blocked'], 'sources': s['sources'], 'hosts': s['hosts'][:5], 'rules': s['rules'][:5],
                'countries': s['countries'][:5], 'days': days})
    return out


def dns(root, edges):
    if not details.dns_enabled(root):
        return {'enabled': False}
    d = details.dns_query('week', limit=5, span=(DAY, edges[7], 7))
    return {'enabled': True, 'n': d['total'], 'blocked': d['blocked'], 'days': d['slots'], 'top': d['top'], 'denied': d['denied']}


def average(rows, key):
    vals = [r[key] for r in rows if isinstance(r.get(key), (int, float)) and not isinstance(r.get(key), bool)]
    return round(sum(vals) / len(vals), 2) if vals else None


def speed(edges):
    hist = monitor.read_json(speedtest.HISTORY, [])
    hist = [h for h in hist if isinstance(h, dict) and isinstance(h.get('t'), int)]
    week = [h for h in hist if edges[7] <= h['t'] < edges[14]]
    prev = [h for h in hist if edges[0] <= h['t'] < edges[7]]
    lows = [h['down'] for h in week if isinstance(h.get('down'), (int, float))]
    return {'n': len(week), 'down': average(week, 'down'), 'up': average(week, 'up'), 'ping': average(week, 'ping'), 'low': min(lows) if lows else None,
            'prev': average(prev, 'down')}


def hostname(root):
    name = (root.findtext('system/hostname') or 'OPNsense').strip()
    domain = (root.findtext('system/domain') or '').strip()
    return re.sub(r'[^A-Za-z0-9.-]', '', name + ('.' + domain if domain else ''))[:200] or 'OPNsense'


def build(fresh=False):
    now = int(time.time())
    root = insight.config()
    dates, edges = period(now)
    cached = monitor.read_json(CACHE, {})
    if cached.get('end') == edges[14] and cached.get('start') == edges[7] and 0 <= now - (cached.get('now') or 0) < (15 if fresh else CACHE_TTL):
        return cached
    out = {'now': now, 'start': edges[7], 'end': edges[14], 'dates': [d.isoformat() for d in dates[7:14]], 'host': hostname(root)}
    jobs = {'usage': lambda: top_week(root, dates), 'outages': lambda: outages(edges), 'uptime': lambda: uptime(dates), 'devices': lambda: devices(edges),
            'threats': lambda: threats(root, edges), 'dns': lambda: dns(root, edges), 'speed': lambda: speed(edges)}
    with ThreadPoolExecutor(max_workers=4) as pool:
        for name, job in {k: pool.submit(j) for k, j in jobs.items()}.items():
            try:
                out[name] = job.result()
            except Exception:
                out[name] = {'failed': True}
    try:
        os.makedirs(monitor.DB_DIR, mode=0o700, exist_ok=True)
        monitor.write_json(CACHE, out)
    except OSError:
        pass
    return out


def mail_settings(root):
    node = root.find('OPNsense/JimmyBones')

    def get(key, fallback=''):
        value = node.findtext(key) if node is not None else None
        return value.strip() if value and value.strip() else fallback
    hour = get('rep_hour', 'h7')
    port = get('rep_port', '587')
    out = {'on': get('rep_mail', '0') == '1', 'day': get('rep_day', 'mon'), 'hour': int(hour[1:]) if re.match(r'^h([01]?\d|2[0-3])$', hour) else 7,
           'to': [a for a in re.split(r'[\s,;]+', get('rep_to')) if ADDRESS.match(a)][:10], 'sender': get('rep_from'), 'server': get('rep_server'),
           'port': int(port) if port.isdigit() and 0 < int(port) < 65536 else 587, 'security': get('rep_security', 'starttls'),
           'verify': get('rep_verify', '1') == '1', 'user': get('rep_user'), 'password': (node.findtext('rep_pass') or '') if node is not None else ''}
    if not ADDRESS.match(out['sender']):
        out['sender'] = out['user'] if ADDRESS.match(out['user']) else out['to'][0] if out['to'] else ''
    out['ready'] = bool(out['server'] and out['to'])
    return out


def mail_status(root):
    m = mail_settings(root)
    state = monitor.read_json(MAIL_STATE, {})
    return {'on': m['on'], 'ready': m['ready'], 'day': m['day'], 'hour': m['hour'], 'to': len(m['to']),
            'last': state.get('sent'), 'error': state.get('error'), 'tried': state.get('tried')}


TEXT = {
    'en': {
        'title': 'Weekly report', 'sum_ok': 'A quiet week without internet outages.', 'sum_out': 'The internet was down {n} for a total of {d}.',
        'sum_none': 'Summary of the last seven days.', 'times': '{n} times', 'once': 'once', 'usage': 'Data usage', 'avail': 'Internet availability', 'attacks': 'Attacks',
        'newdev': 'New devices', 'dns': 'DNS blocked', 'speed': 'Speedtest', 'down': 'Download', 'up': 'Upload', 'top': 'Top devices', 'outages': 'Internet outages',
        'none_out': 'No internet outage recorded.', 'net': 'Internet down', 'gap': 'No data (firewall off or restarting)', 'sources': 'Top attackers', 'rules': 'Top alerts',
        'none_thr': 'No attacks recorded.', 'none_dev': 'No new devices.', 'denied': 'Blocked domains', 'targets': 'Monitored targets', 'more': 'and {n} more',
        'vs': 'vs. previous week', 'same': 'as in the previous week', 'nblocked': '{n} blocked', 'ofq': '{n} of {t} queries', 'known': '{n} known in total',
        'offnet': 'off', 'ping': 'Ping', 'tests': '{n} tests, lowest download {m}', 'unknown': 'Unknown device', 'failed': 'could not be loaded',
        'foot': 'Sent by the JimmyBones theme on {h}. You can turn this e-mail off in System: Settings: JimmyBones Theme, tab Weekly report.', 'gw': 'Single gateways',
        'gwrow': '{n}, {d} in total', 'nodata': 'no data', 'untold': 'Recorded since {t}', 'partial': 'Alerts available since {t}'},
    'de': {
        'title': 'Wochenbericht', 'sum_ok': 'Eine ruhige Woche ohne Internet-Ausfälle.', 'sum_out': 'Das Internet war {n} ausgefallen, zusammen {d}.',
        'sum_none': 'Zusammenfassung der letzten sieben Tage.', 'times': '{n}-mal', 'once': 'einmal', 'usage': 'Datenverbrauch', 'avail': 'Internet-Verfügbarkeit', 'attacks': 'Angriffe',
        'newdev': 'Neue Geräte', 'dns': 'DNS geblockt', 'speed': 'Speedtest', 'down': 'Download', 'up': 'Upload', 'top': 'Geräte mit dem höchsten Verbrauch', 'outages': 'Internet-Ausfälle',
        'none_out': 'Kein Internet-Ausfall aufgezeichnet.', 'net': 'Internet ausgefallen', 'gap': 'Keine Daten (Firewall aus oder Neustart)', 'sources': 'Häufigste Angreifer', 'rules': 'Häufigste Meldungen',
        'none_thr': 'Keine Angriffe aufgezeichnet.', 'none_dev': 'Keine neuen Geräte.', 'denied': 'Geblockte Domains', 'targets': 'Überwachte Ziele', 'more': 'und {n} weitere',
        'vs': 'zur Vorwoche', 'same': 'wie in der Vorwoche', 'nblocked': '{n} geblockt', 'ofq': '{n} von {t} Anfragen', 'known': '{n} insgesamt bekannt',
        'offnet': 'aus', 'ping': 'Ping', 'tests': '{n} Tests, niedrigster Download {m}', 'unknown': 'Unbekanntes Gerät', 'failed': 'konnte nicht geladen werden',
        'foot': 'Gesendet vom JimmyBones-Theme auf {h}. Abschalten lässt sich diese E-Mail unter System: Einstellungen: JimmyBones Theme, Reiter Weekly report.', 'gw': 'Einzelne Gateways',
        'gwrow': '{n}, zusammen {d}', 'nodata': 'keine Daten', 'untold': 'Aufgezeichnet seit {t}', 'partial': 'Meldungen vorhanden seit {t}'}
}


class Writer:
    def __init__(self, lang):
        self.de = lang == 'de'
        self.words = TEXT[lang]

    def t(self, key, **values):
        out = self.words[key]
        for k, v in values.items():
            out = out.replace('{%s}' % k, str(v))
        return out

    def num(self, value, digits=0):
        out = '{:,.{}f}'.format(value, digits)
        return out.translate(str.maketrans(',.', '.,')) if self.de else out

    def bytes(self, value):
        units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
        value = float(value or 0)
        i = 0
        while value >= 1000 and i < len(units) - 1:
            value /= 1000
            i += 1
        return self.num(value, 0 if i == 0 else 2 if value < 10 else 1 if value < 100 else 0) + ' ' + units[i]

    def span(self, secs):
        secs = int(secs)
        if secs < 60:
            return '%d s' % secs
        mins = int(round(secs / 60))
        if mins < 60:
            return '%d min' % mins
        if mins < 1440:
            return ('%d h %d min' % (mins // 60, mins % 60)) if mins % 60 else '%d h' % (mins // 60)
        days, hours = mins // 1440, mins % 1440 // 60
        return ('%d d %d h' if not self.de else '%d T %d h') % (days, hours)

    def times(self, n):
        return self.t('once') if n == 1 else self.t('times', n=self.num(n))

    def when(self, t):
        return time.strftime('%d.%m. %H:%M' if self.de else '%d %b %H:%M', time.localtime(t))

    def day(self, iso, year=False):
        d = date.fromisoformat(iso)
        if self.de:
            return d.strftime('%d.%m.%Y' if year else '%d.%m.')
        return d.strftime('%d %b %Y' if year else '%d %b')

    def avail(self, value):
        value = int(value * 100) / 100
        return self.num(value, 0 if value >= 100 else 2 if value >= 99 else 1) + ' %'

    def delta(self, now, prev):
        if prev is None or not prev:
            return ''
        pct = (now - prev) / prev * 100
        if abs(pct) < 0.5:
            return self.t('same')
        return ('+' if pct > 0 else '−') + self.num(abs(pct)) + ' % ' + self.t('vs')


def sections(r, w):
    tiles = []
    parts = []
    u = r['usage']
    if u.get('failed'):
        parts.append((w.t('usage'), '', [], w.t('failed')))
    elif u['enabled']:
        down, up = sum(u['down']), sum(u['up'])
        tiles.append((w.t('usage'), w.bytes(down + up), w.delta(down + up, u['prev']), ''))
        rows = [(h['name'] or h['vendor'] or h['ip'], ' · '.join(x for x in (h['ip'], h['intf']) if x), w.bytes(h['down'] + h['up'])) for h in u['hosts'][:6]]
        parts.append((w.t('top'), '%s %s, %s %s' % (w.t('down'), w.bytes(down), w.t('up'), w.bytes(up)), rows, w.t('nodata')))
    o = r['outages']
    if o.get('failed'):
        parts.append((w.t('outages'), '', [], w.t('failed')))
    elif o.get('ready'):
        tiles.append((w.t('avail'), w.avail(o['avail']), w.span(o['secs']) + ' ' + w.t('offnet') if o['secs'] else '', 'bad' if o['avail'] < 99 else 'warn' if o['secs'] else 'ok'))
        rows = [(w.t(e['kind']), w.when(e['start']), w.span(e['secs'])) for e in o['events']]
        rows += [(name, w.t('gw'), w.t('gwrow', n=w.times(n), d=w.span(secs))) for name, n, secs in o['gw']]
        parts.append((w.t('outages'), w.t('untold', t=w.when(o['since'])) if o['since'] else '', rows, w.t('none_out')))
    t = r['threats']
    if t.get('failed'):
        parts.append((w.t('attacks'), '', [], w.t('failed')))
    elif t['enabled']:
        tiles.append((w.t('attacks'), w.num(t['n']), w.t('nblocked', n=w.num(t['blocked'])) if t['n'] else '', ''))
        note = w.t('partial', t=w.when(t['since'])) if t['since'] else ''
        parts.append((w.t('sources'), note, [(h['ip'], h['cc'], w.num(h['n']) + ' ×') for h in t['hosts']], w.t('none_thr')))
        if t['rules']:
            parts.append((w.t('rules'), '', [(x['text'], 'Suricata' if x['src'] == 'ids' else 'CrowdSec', w.num(x['n']) + ' ×') for x in t['rules']], ''))
    d = r['devices']
    if d.get('failed'):
        parts.append((w.t('newdev'), '', [], w.t('failed')))
    elif d['enabled'] and d['ready']:
        tiles.append((w.t('newdev'), w.num(d['n']), w.t('known', n=w.num(d['known'])), 'warn' if d['n'] else ''))
        rows = [(x['name'] or x['vendor'] or w.t('unknown'), ' · '.join(v for v in (x['ip'], x['mac'], x['intf']) if v), w.when(x['first'])) for x in d['rows'][:8]]
        if d['n'] > 8:
            rows.append((w.t('more', n=w.num(d['n'] - 8)), '', ''))
        parts.append((w.t('newdev'), '', rows, w.t('none_dev')))
    q = r['dns']
    if q.get('failed'):
        parts.append((w.t('dns'), '', [], w.t('failed')))
    elif q['enabled'] and q['n']:
        tiles.append((w.t('dns'), w.num(q['blocked'] / q['n'] * 100, 1) + ' %', w.t('ofq', n=w.num(q['blocked']), t=w.num(q['n'])), ''))
        if q['denied']:
            parts.append((w.t('denied'), '', [(name, '', w.num(n) + ' ×') for name, n in q['denied']], ''))
    s = r['speed']
    if not s.get('failed') and s['n'] and s['down'] is not None:
        tiles.append((w.t('speed'), w.num(s['down']) + ' Mbit/s', w.delta(s['down'], s['prev']), ''))
        rows = [(w.t('down'), '', w.num(s['down'], 1) + ' Mbit/s')]
        if s['up'] is not None:
            rows.append((w.t('up'), '', w.num(s['up'], 1) + ' Mbit/s'))
        if s['ping'] is not None:
            rows.append((w.t('ping'), '', w.num(s['ping'], 1) + ' ms'))
        parts.append((w.t('speed'), w.t('tests', n=w.num(s['n']), m=w.num(s['low'], 1) + ' Mbit/s'), rows, ''))
    a = r['uptime']
    if not a.get('failed') and a['enabled'] and a['targets']:
        parts.append((w.t('targets'), '', [(x['name'], x['target'] if x['target'] != x['name'] else '', w.t('nodata') if x['pct'] is None else w.avail(x['pct'])) for x in a['targets']], ''))
    return tiles, parts


def headline(r, w):
    o = r['outages']
    if o.get('failed') or not o.get('ready'):
        return w.t('sum_none')
    return w.t('sum_out', n=w.times(o['n']), d=w.span(o['secs'])) if o['n'] else w.t('sum_ok')


def render(r, lang):
    w = Writer(lang)
    tiles, parts = sections(r, w)
    e = html.escape
    span = w.day(r['dates'][0]) + ' – ' + w.day(r['dates'][-1], True)
    head = headline(r, w)
    foot = w.t('foot', h=r['host'])
    text = ['%s  %s' % (w.t('title'), span), r['host'], '', head, '']
    text += ['%s: %s%s' % (a, b, ' (%s)' % c if c else '') for a, b, c, _ in tiles]
    for title, note, rows, empty in parts:
        text += ['', title + (' – ' + note if note else ''), '-' * len(title)]
        text += ['%s%s%s' % (a, ' (%s)' % b if b else '', ': ' + c if c else '') for a, b, c in rows] or [empty]
    text += ['', '-- ', foot]
    font = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"
    shades = {'ok': '#14713a', 'warn': '#8a5300', 'bad': '#b42318', '': '#1c1917'}
    out = ['<!DOCTYPE html><html lang="%s"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>%s</title></head>' % (lang, e(w.t('title'))),
           '<body style="margin:0;padding:0;background:#f4f2f0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2f0"><tr><td align="center" style="padding:24px 10px">',
           '<table role="presentation" width="100%%" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border:1px solid #e4dfdb;border-radius:14px;%s;color:#1c1917">' % font,
           '<tr><td style="padding:24px 26px 18px;border-top:5px solid #e8490f;border-radius:14px 14px 0 0"><div style="font-size:12px;color:#6b635d">%s</div>' % e(r['host']),
           '<div style="font-size:24px;font-weight:700;line-height:1.25">%s</div><div style="font-size:14px;color:#6b635d">%s</div>' % (e(w.t('title')), e(span)),
           '<div style="margin-top:12px;font-size:15px">%s</div></td></tr>' % e(head)]
    if tiles:
        out.append('<tr><td style="padding:0 20px 8px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">')
        for i in range(0, len(tiles), 2):
            out.append('<tr>')
            for a, b, c, cls in tiles[i:i + 2]:
                out.append('<td width="50%%" valign="top" style="padding:5px"><div style="padding:11px 13px;border:1px solid #e4dfdb;border-radius:10px;background:#faf8f7"><div style="font-size:11px;color:#6b635d">%s</div>'
                           '<div style="font-size:20px;font-weight:700;color:%s">%s</div><div style="font-size:12px;color:#6b635d">%s</div></div></td>' % (e(a), shades[cls], e(b), e(c) or '&nbsp;'))
            if len(tiles[i:i + 2]) == 1:
                out.append('<td width="50%"></td>')
            out.append('</tr>')
        out.append('</table></td></tr>')
    for title, note, rows, empty in parts:
        out.append('<tr><td style="padding:16px 26px 4px"><div style="font-size:15px;font-weight:700">%s</div>' % e(title))
        if note:
            out.append('<div style="font-size:12px;color:#6b635d">%s</div>' % e(note))
        out.append('<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px">')
        for a, b, c in rows:
            out.append('<tr><td style="padding:7px 8px 7px 0;border-top:1px solid #ece8e5;font-size:14px;word-break:break-word">%s%s</td><td align="right" valign="top" style="padding:7px 0;border-top:1px solid #ece8e5;font-size:14px;font-weight:600;white-space:nowrap">%s</td></tr>' %
                       (e(a), '<div style="font-size:12px;color:#6b635d">%s</div>' % e(b) if b else '', e(c)))
        if not rows:
            out.append('<tr><td style="padding:7px 0;border-top:1px solid #ece8e5;font-size:14px;color:#6b635d">%s</td></tr>' % e(empty))
        out.append('</table></td></tr>')
    out.append('<tr><td style="padding:18px 26px 22px;font-size:11.5px;line-height:1.5;color:#6b635d">%s</td></tr></table></td></tr></table></body></html>' % e(foot))
    return '%s %s – %s' % (w.t('title'), span, r['host']), '\n'.join(text) + '\n', ''.join(out)


def language(root):
    chosen = root.findtext('OPNsense/JimmyBones/language') or 'auto'
    if chosen in TEXT:
        return chosen
    return 'de' if (root.findtext('system/language') or '').lower().startswith('de') else 'en'


def login(server, user, password):
    if (user + password).isascii():
        server.login(user, password)
        return
    server.ehlo_or_helo_if_needed()
    if not server.has_extn('auth'):
        raise smtplib.SMTPNotSupportedError('SMTP AUTH extension not supported by server.')
    code, answer_text = server.docmd('AUTH', 'PLAIN ' + base64.b64encode(('\0%s\0%s' % (user, password)).encode()).decode())
    if code not in (235, 503):
        raise smtplib.SMTPAuthenticationError(code, answer_text)


def deliver(m, message, host):
    ctx = ssl.create_default_context()
    if not m['verify']:
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
    if m['security'] == 'ssl':
        server = smtplib.SMTP_SSL(m['server'], m['port'], local_hostname=host, timeout=20, context=ctx)
    else:
        server = smtplib.SMTP(m['server'], m['port'], local_hostname=host, timeout=20)
    try:
        if m['security'] == 'starttls':
            server.starttls(context=ctx)
        if m['user']:
            login(server, m['user'], m['password'])
        server.sock.settimeout(80)
        refused = server.send_message(message)
        try:
            server.sock.settimeout(5)
            server.quit()
        except (OSError, AttributeError):
            pass
        return refused
    finally:
        server.close()


def reason(exc):
    if isinstance(exc, smtplib.SMTPAuthenticationError):
        return 'auth'
    if isinstance(exc, smtplib.SMTPRecipientsRefused):
        return 'recipient'
    if isinstance(exc, smtplib.SMTPSenderRefused):
        return 'sender'
    if isinstance(exc, smtplib.SMTPNotSupportedError):
        return 'support'
    if isinstance(exc, ssl.SSLCertVerificationError):
        return 'cert'
    if isinstance(exc, ssl.SSLError):
        return 'tls'
    if isinstance(exc, smtplib.SMTPServerDisconnected):
        return 'connect'
    if isinstance(exc, smtplib.SMTPException):
        return 'support' if 'authentication method' in str(exc) else 'other'
    return 'connect' if isinstance(exc, OSError) else 'other'


def explain(exc):
    if isinstance(exc, smtplib.SMTPRecipientsRefused):
        exc = '; '.join('%s: %s' % (a, answer(v)) for a, v in exc.recipients.items())
    elif isinstance(exc, smtplib.SMTPResponseException):
        exc = answer((exc.smtp_code, exc.smtp_error))
    return re.sub(r'\s+', ' ', str(exc))[:300]


def answer(pair):
    code, msg = pair
    return '%s %s' % (code, msg.decode('utf-8', 'replace') if isinstance(msg, bytes) else msg)


def send(root, m):
    if not m['ready']:
        return {'status': 'failed', 'code': 'setup', 'detail': ''}
    r = build()
    subject, text, page = render(r, language(root))
    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = 'OPNsense <%s>' % m['sender']
    msg['To'] = ', '.join(m['to'])
    msg['Date'] = formatdate(localtime=True)
    msg['Message-ID'] = make_msgid(domain=r['host'])
    msg['Auto-Submitted'] = 'auto-generated'
    msg.set_content(text)
    msg.add_alternative(page, subtype='html')
    try:
        refused = deliver(m, msg, r['host'])
    except Exception as exc:
        return {'status': 'failed', 'code': reason(exc), 'detail': explain(exc)}
    if refused:
        return {'status': 'ok', 'code': 'some', 'detail': ', '.join(refused)[:300]}
    return {'status': 'ok', 'code': '', 'detail': ''}


def mail(scheduled=None):
    os.makedirs(monitor.DB_DIR, mode=0o700, exist_ok=True)
    with open(MAIL_LOCK, 'w') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            return {'status': 'failed', 'code': 'busy', 'detail': ''}
        root = insight.config()
        out = send(root, mail_settings(root))
        state = monitor.read_json(MAIL_STATE, {})
        now = int(time.time())
        state.update({'tried': now, 'error': '' if out['status'] == 'ok' else (out['detail'] or out['code'])})
        if out['status'] == 'ok':
            state['sent'] = now
            if scheduled:
                state['slot'] = scheduled
        monitor.write_json(MAIL_STATE, state)
        return out


def due(m, now, state):
    if not m['on'] or not m['ready'] or m['day'] not in WEEKDAYS:
        return None
    today = datetime.fromtimestamp(now).date()
    for back in (0, 1):
        day = today - timedelta(days=back)
        if day.weekday() == WEEKDAYS.index(m['day']):
            slot = int(time.mktime((day.year, day.month, day.day, m['hour'], 0, 0, 0, 0, -1)))
            if slot <= now < slot + DAY and state.get('slot') != slot:
                return slot
    return None


def cron():
    slot = due(mail_settings(insight.config()), int(time.time()), monitor.read_json(MAIL_STATE, {}))
    if slot:
        mail(slot)


def main():
    action = sys.argv[1] if len(sys.argv) > 1 else ''
    arg = sys.argv[2] if len(sys.argv) > 2 else ''
    if action == 'cron':
        cron()
        return
    if action == 'show':
        out = dict(build(arg == 'fresh'), mail=mail_status(insight.config()))
    elif action == 'send':
        out = mail()
    else:
        out = {'error': 'unknown action'}
    print(json.dumps(out, separators=(',', ':')))


if __name__ == '__main__':
    main()
