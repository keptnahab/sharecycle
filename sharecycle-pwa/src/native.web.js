// Web build: no native features. vite.config.js maps "#native" to this file, or to
// native.ios.js for the iPhone app (`--mode ios`), so the website never loads Capacitor.
export const NATIVE = false;
export const BASE = () => location.origin + location.pathname;
export const PAGE = p => p;
export const restore = async () => {};
export const backup = () => {};
export const share = null;
export const copy = text => navigator.clipboard.writeText(text);
export const post = (url, text) => fetch(url, { method: 'POST', body: text, keepalive: true });
export const allowReminders = async () => false;
export const setReminders = () => {};
export const addEvents = null;
export const statusBar = () => {};
export const tick = () => {};
