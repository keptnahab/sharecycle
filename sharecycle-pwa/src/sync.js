// Live sharing. The share link carries `#s=<id>.<key>`; the key never leaves the fragment, so
// the relay (sync-server/) only ever stores data it cannot read. The write token stays on the
// owner's device and is never part of the link: a partner can read, but not write.
const API = import.meta.env.VITE_SYNC_URL || 'https://kuehbandner.eu/api.php';
const OK = 'sc-sync'; // owner: {id,key,tok,sp,sxt,sent}

const enc = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const rnd = n => enc(crypto.getRandomValues(new Uint8Array(n)));

export const loadSync = () => { try { return JSON.parse(localStorage.getItem(OK)); } catch { return null; } };
export const saveSync = s => { try { s ? localStorage.setItem(OK, JSON.stringify(s)) : localStorage.removeItem(OK); } catch {} };
export const newShare = () => ({ id: rnd(16), key: rnd(32), tok: rnd(32) });
export const parseShare = h => { const m = /^([\w-]{22})\.([\w-]{43})$/.exec(h || ''); return m ? { id: m[1], key: m[2] } : null; };

const aes = (key, use) => crypto.subtle.importKey('raw', dec(key), 'AES-GCM', false, [use]);
const seal = async ({ id, key }, text) => {
  const raw = new TextEncoder().encode(text);
  const padded = new Uint8Array(Math.ceil((raw.length + 1) / 512) * 512).fill(32); // hide the exact length
  padded.set(raw);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(id) }, await aes(key, 'encrypt'), padded));
  const all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12);
  return enc(all);
};
const open = async ({ id, key }, data) => {
  const all = dec(data);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12), additionalData: new TextEncoder().encode(id) }, await aes(key, 'decrypt'), all.slice(12));
  return JSON.parse(new TextDecoder().decode(pt));
};

const post = body => fetch(API, { method: 'POST', body: JSON.stringify(body), keepalive: true });

export const pushShare = async (share, text, notify) => {
  const r = await post({ do: 'put', id: share.id, tok: share.tok, data: await seal(share, text), notify });
  if (!r.ok) throw new Error(String(r.status));
};
export const endShare = async share => {
  const r = await post({ do: 'del', id: share.id, tok: share.tok });
  if (!r.ok) throw new Error(String(r.status));
};
// -> payload object, or "gone" when the owner stopped sharing
export const pullShare = async share => {
  const r = await fetch(`${API}?id=${share.id}`, { cache: 'no-store' });
  if (r.status === 410) return 'gone';
  if (!r.ok) throw new Error(String(r.status));
  return open(share, (await r.json()).data);
};

export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
export const pushState = async () => {
  if (!pushSupported() || Notification.permission !== 'granted') return null;
  return (await navigator.serviceWorker.ready).pushManager.getSubscription();
};
// Must be called straight from a tap: the permission prompt needs the user gesture.
export const pushOn = async share => {
  if (await Notification.requestPermission() !== 'granted') return false;
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    const { key } = await (await fetch(`${API}?vapid`)).json();
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: dec(key) });
  }
  return linkPush(share, sub);
};
export const linkPush = async (share, sub) => (await post({ do: 'sub', id: share.id, endpoint: sub.endpoint })).ok;
export const pushOff = async share => {
  const sub = await pushState();
  if (!sub) return;
  await post({ do: 'unsub', id: share.id, endpoint: sub.endpoint }).catch(() => {});
  await sub.unsubscribe();
};
