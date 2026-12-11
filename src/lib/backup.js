// Backup & recovery mechanism (survives app uninstall on Android via Documents + Share, plus Web download & clipboard).
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { exportJSON, importJSON, update, getState } from './store.js';
import { download } from './ui.js';

const AUTO_DIR = 'OPIc-AL-Coach';
const AUTO_FILE = `${AUTO_DIR}/opic-al-coach-auto-backup.json`;
const isNative = () => Capacitor.isNativePlatform();

export function markBackedUp() {
  update((s) => { s.profile.lastBackupAt = Date.now(); });
}

export function needsBackupReminder() {
  const s = getState();
  const xp = Object.values(s.activity || {}).reduce((a, b) => a + b, 0);
  if (xp < 50) return false;
  const last = s.profile.lastBackupAt || 0;
  return Date.now() - last > 7 * 86400000;
}

export async function backupToDevice({ share = true } = {}) {
  markBackedUp();
  const json = exportJSON();
  const filename = `opic-al-coach-backup-${new Date().toISOString().slice(0, 10)}.json`;

  if (!isNative()) {
    download(filename, json);
    return { mode: 'web', path: filename };
  }

  // 1. Save persistent auto-backup in Documents (survives app uninstall on Android)
  try {
    await Filesystem.writeFile({
      path: AUTO_FILE,
      data: json,
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
      recursive: true,
    });
  } catch (e) { console.warn('Documents backup skipped:', e); }

  // 2. Write to Cache and open Android Share Sheet (Google Drive, KakaoTalk, Email, Files)
  if (share) {
    const res = await Filesystem.writeFile({
      path: filename,
      data: json,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    await Share.share({
      title: 'OPIc AL Coach 학습 백업',
      text: 'OPIc AL Coach 학습 기록 백업 파일입니다.',
      url: res.uri,
      dialogTitle: '백업 파일 저장/공유 위치 선택',
    });
  }
  return { mode: 'android', path: `Documents/${AUTO_FILE}` };
}

let lastAutoTs = 0;
export async function autoBackupSilent() {
  if (!isNative()) return;
  const now = Date.now();
  if (now - lastAutoTs < 30000) return; // throttle to max once per 30s
  lastAutoTs = now;
  try {
    await Filesystem.writeFile({
      path: AUTO_FILE,
      data: exportJSON(),
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
      recursive: true,
    });
  } catch { /* ignore if permission not granted */ }
}

export async function restoreFromDeviceAutoBackup() {
  if (!isNative()) throw new Error('안드로이드 앱에서만 기기 자동 백업을 조회할 수 있습니다.');
  const res = await Filesystem.readFile({
    path: AUTO_FILE,
    directory: Directory.Documents,
    encoding: Encoding.UTF8,
  });
  importJSON(res.data);
  return true;
}

export async function hasDeviceAutoBackup() {
  if (!isNative()) return false;
  try {
    await Filesystem.stat({ path: AUTO_FILE, directory: Directory.Documents });
    return true;
  } catch { return false; }
}
