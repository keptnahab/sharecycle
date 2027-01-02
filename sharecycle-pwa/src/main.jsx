import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/plus-jakarta-sans';
import ShareCycle from './ShareCycle';
import { NATIVE, restore } from '#native';

// Home-screen apps are resumed, not reloaded, so the browser rarely looks for a new version
// on its own. Check on start, on every resume and hourly. When a new service worker takes
// over, reload once — otherwise the old code keeps running until the app is relaunched.
if (!NATIVE && import.meta.env.PROD && 'serviceWorker' in navigator) {
  const sw = navigator.serviceWorker;
  let hadController = !!sw.controller; // false on the very first visit: nothing to replace
  let reloading = false;
  sw.addEventListener('controllerchange', () => {
    if (hadController && !reloading) { reloading = true; window.location.reload(); }
    hadController = true;
  });
  sw.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(reg => {
    const check = () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    };
    document.addEventListener('visibilitychange', check);
    setInterval(check, 60 * 60 * 1000);
  }).catch(() => {});
}

restore().then(() => ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ShareCycle />
  </React.StrictMode>
));
