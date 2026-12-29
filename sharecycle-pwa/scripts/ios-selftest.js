// Runs inside the app in the simulator (see .github/workflows/ios.yml), never in a release.
// Results go to the console, which the workflow reads.
(async () => {
  const P = window.Capacitor.Plugins, step = sessionStorage.getItem('t') || '1';
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const check = async (name, fn) => {
    let r; try { r = await Promise.race([fn(), wait(20000).then(() => 'timeout')]); } catch (e) { r = String(e && e.message || e); }
    console.log(`SELFTEST ${r === true ? 'ok' : 'FAIL'} ${name}${r === true ? '' : ': ' + r}`);
  };
  const next = n => { sessionStorage.setItem('t', n); location.reload(); };
  await wait(1500);
  const day = n => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  if (step === '1') {
    await check('first start shows setup', async () => document.body.innerText.includes('ShareCycle'));
    await check('Web Crypto AES-GCM', async () => { const k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']); return (await crypto.subtle.encrypt({ name: 'AES-GCM', iv: new Uint8Array(12) }, k, new Uint8Array(4))).byteLength === 20; });
    // An empty request stores nothing: 400 = origin accepted, 403 = refused.
    await check('relay accepts the app', async () => { const r = await P.CapacitorHttp.request({ method: 'POST', url: 'https://kuehbandner.eu/api.php', data: '{}', headers: { 'Content-Type': 'text/plain', Origin: 'https://sharecycleapp.netlify.app' } }); return r.status === 400 || 'status ' + r.status; });
    await check('calendar entry', async () => (await P.Calendar.add({ events: [{ title: 'Test', start: day(1), end: day(3) }] })).added);
    await check('safe area', async () => { const n = document.querySelector('nav'); return parseFloat(getComputedStyle(n).paddingTop) > 40 || 'padding ' + getComputedStyle(n).paddingTop; });
    await check('bundled font', async () => { await document.fonts.ready; return [...document.fonts].some(f => f.status === 'loaded') || 'none loaded'; });
    await check('no notification question at first start', async () => { const d = (await P.LocalNotifications.checkPermissions()).display; return d === 'prompt' || d; });
    localStorage.setItem('sc-v1', JSON.stringify({ nm: 'Luna', lp: day(-10), ps: [day(-39), day(-10)], cl: 28, pl: 5, dk: true, pss: [], lg: 'de', rm: { period: true, pms: true } }));
    next('2');
  } else if (step === '2') {
    await check('calendar is shown', async () => /Tag 11/.test(document.body.innerText));
// Nobody can tap "Allow" here, so only the question itself is checked. Test real reminders on a device.
    await check('reminders ask for permission', async () => { const d = (await P.LocalNotifications.checkPermissions()).display; return d === 'prompt' || d === 'granted' || d; });
    await check('copy in preferences', async () => (await P.Preferences.get({ key: 'sc-v1' })).value === localStorage.getItem('sc-v1'));
    localStorage.clear(); next('3');
  } else if (step === '3') {
    await check('data restored after storage was cleared', async () => /Tag 11/.test(document.body.innerText));
    console.log('SELFTEST done');
  }
})();
