// iPhone app (Capacitor). Same exports as native.web.js.
import { registerPlugin } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { Share } from '@capacitor/share';
import { Clipboard } from '@capacitor/clipboard';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { StatusBar, Style } from '@capacitor/status-bar';

const WEB = 'https://sharecycleapp.netlify.app';
const Calendar = registerPlugin('Calendar'); // ios/App/App/CalendarPlugin.swift

export const NATIVE = true;
// Links must open on the partner's phone, so they always point to the website.
export const BASE = () => WEB + '/';
export const PAGE = p => WEB + p;

// iOS may clear a web view's localStorage when space runs low. The owner's data exists nowhere
// else, so a copy is kept in the app's own preferences and put back before the first render.
const KEYS = ['sc-v1'];
const saved = {};
export const restore = async () => {
  for (const k of KEYS) {
    try {
      const { value } = await Preferences.get({ key: k });
      saved[k] = value;
      if (value !== null && localStorage.getItem(k) === null) localStorage.setItem(k, value);
    } catch {}
  }
};
export const backup = () => {
  for (const k of KEYS) {
    const v = localStorage.getItem(k);
    if (v === (saved[k] ?? null)) continue;
    saved[k] = v;
    (v === null ? Preferences.remove({ key: k }) : Preferences.set({ key: k, value: v })).catch(() => { saved[k] = undefined; });
  }
};

export const share = data => Share.share(data);
export const copy = text => Clipboard.write({ string: text });

export const allowReminders = async () => (await LocalNotifications.requestPermissions()).display === 'granted';
// Replaces everything scheduled so far. Calls run one after another: two overlapping runs
// could otherwise cancel each other's reminders or leave old ones behind.
let queue = Promise.resolve();
export const setReminders = (dates, body) => {
  queue = queue.then(async () => {
    const { notifications: old } = await LocalNotifications.getPending();
    if (old.length) await LocalNotifications.cancel({ notifications: old.map(n => ({ id: n.id })) });
    if (dates.length) await LocalNotifications.schedule({ notifications: dates.map((at, i) => ({ id: i + 1, title: 'ShareCycle', body, schedule: { at } })) });
  }).catch(() => {});
};

// -> true when added, false when access to the calendar was refused
export const addEvents = async events => (await Calendar.add({ events })).added;

export const statusBar = dark => { StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {}); };
export const tick = () => { Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}); };
