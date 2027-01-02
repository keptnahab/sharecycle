// Cleanup only. For a few days in December 2026 share links could update automatically through a
// relay server (`#s=` links). Nothing is uploaded anymore. This ends shares from that time, so
// that their encrypted copy is deleted from the server. Remove once nobody has such a share.
const API = import.meta.env.VITE_SYNC_URL || 'https://kuehbandner.eu/api.php';
const OK = 'sc-sync'; // owner: {id,key,tok,sp,sxt,sent}

export const oldShare = () => { try { const y = JSON.parse(localStorage.getItem(OK)); return y?.id ? y : null; } catch { return null; } };
// Keeps the entry until the server has confirmed, so the next start tries again.
export const endOldShare = async () => {
  const y = oldShare();
  if (!y) return;
  try {
    const r = await fetch(API, { method: 'POST', body: JSON.stringify({ do: 'del', id: y.id, tok: y.tok }) });
    if (r.ok) localStorage.removeItem(OK);
  } catch {}
};
// Partner: give the notification address back, nothing is sent to it anymore.
export const dropPush = async () => {
  try { await (await (await navigator.serviceWorker.getRegistration())?.pushManager?.getSubscription())?.unsubscribe(); } catch {}
};
