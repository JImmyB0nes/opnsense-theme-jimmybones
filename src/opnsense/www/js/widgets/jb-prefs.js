let cache = null;

export function prefs() {
    if (!cache) {
        const ctl = typeof AbortController === 'function' ? new AbortController() : null;
        const load = fetch('/ui/themes/JimmyBones/build/custom/settings.json', { cache: 'no-store', credentials: 'same-origin', signal: ctl ? ctl.signal : undefined })
            .then(r => (r.ok ? r.json() : {}))
            .then(s => (s && s.widgets && typeof s.widgets === 'object' ? s.widgets : {}))
            .catch(() => ({}));
        const late = new Promise(resolve => setTimeout(() => {
            if (ctl) {
                ctl.abort();
            }
            resolve({});
        }, 4000));
        cache = Promise.race([load, late]);
    }
    return cache;
}

export function pace(w) {
    if (w.jbBaseTick === undefined) {
        w.jbBaseTick = w.tickTimeout;
    }
    return prefs().then(p => {
        const f = { fast: 0.5, eco: 2 }[p.pace] || 1;
        w.tickTimeout = Math.max(1, Math.round(w.jbBaseTick * f));
        w.prefs = p;
        return p;
    });
}

export function rate(bits, p) {
    let v = Number(bits) || 0;
    const bytes = p && p.units === 'bytes';
    if (bytes) {
        v /= 8;
    }
    const u = bytes ? ['B/s', 'kB/s', 'MB/s', 'GB/s'] : ['bit/s', 'kbit/s', 'Mbit/s', 'Gbit/s'];
    let i = 0;
    while (v >= 1000 && i < u.length - 1) {
        v /= 1000;
        i++;
    }
    return (i === 0 ? Math.round(v) : v.toFixed(v < 10 ? 1 : 0)) + ' ' + u[i];
}
