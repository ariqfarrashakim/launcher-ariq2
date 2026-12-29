export type ScreenView = 'lock' | 'home' | 'drawer';
export type ThemeMode = 'lcd' | 'mono';

export interface HomeAppItem {
  key: string;
  label: string;
  launchName: string;
  code: string;
  action?: 'calculator' | 'settings';
}

export interface DrawerAppItem {
  name: string;
  launchName: string;
  action?: 'calculator' | 'settings';
}

export interface LockNotification {
  id: string;
  text: string;
  launchName: string;
}

export const HOME_APPS: HomeAppItem[] = [
  { key: '1', label: 'TELEPON', launchName: 'TELEPON', code: 'TEL' },
  { key: '2', label: 'PESAN / WA', launchName: 'PESAN / WA', code: 'MSG' },
  { key: '3', label: 'KAMERA', launchName: 'KAMERA', code: 'CAM' },
  { key: '4', label: 'INSTAGRAM', launchName: 'INSTAGRAM', code: 'IGM' },
  { key: '5', label: 'KALKULATOR', launchName: 'KALKULATOR', code: 'CAL', action: 'calculator' },
  { key: '6', label: 'PENGATURAN', launchName: 'PENGATURAN', code: 'CFG', action: 'settings' },
];

const RAW_DRAWER_APPS: DrawerAppItem[] = [
  { name: 'Browser', launchName: 'BROWSER' },
  { name: 'File Manager', launchName: 'FILE MANAGER' },
  { name: 'Galeri', launchName: 'GALERI' },
  { name: 'Instagram', launchName: 'INSTAGRAM' },
  { name: 'Jam/Alarm', launchName: 'JAM/ALARM' },
  { name: 'Kalkulator', launchName: 'KALKULATOR', action: 'calculator' },
  { name: 'Kamera', launchName: 'KAMERA' },
  { name: 'Kontak', launchName: 'KONTAK' },
  { name: 'Maps', launchName: 'MAPS' },
  { name: 'Musik', launchName: 'MUSIK' },
  { name: 'Pengaturan', launchName: 'PENGATURAN', action: 'settings' },
  { name: 'Pesan', launchName: 'PESAN' },
  { name: 'Telepon', launchName: 'TELEPON' },
  { name: 'WhatsApp', launchName: 'WHATSAPP' },
  { name: 'YouTube', launchName: 'YOUTUBE' },
];

export const DRAWER_APPS: DrawerAppItem[] = [...RAW_DRAWER_APPS].sort((a, b) =>
  a.name.localeCompare(b.name, 'id'),
);

export const INITIAL_NOTIFICATIONS: LockNotification[] = [
  { id: 'wa', text: '[!] 2 PESAN WA', launchName: 'WHATSAPP' },
  { id: 'ig', text: '[!] 1 DM IG', launchName: 'INSTAGRAM' },
];

const ID_DAYS = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
const ID_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function formatIndonesianDate(date: Date): string {
  const day = ID_DAYS[date.getDay()];
  const num = pad2(date.getDate());
  const month = ID_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day}, ${num} ${month} ${year}`;
}

export function formatClock(date: Date, use24h: boolean, includeSeconds: boolean): { time: string; suffix: string } {
  let hours = date.getHours();
  let suffix = '';
  if (!use24h) {
    suffix = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
  }
  const base = `${pad2(hours)}:${pad2(date.getMinutes())}`;
  const time = includeSeconds ? `${base}:${pad2(date.getSeconds())}` : base;
  return { time, suffix };
}
