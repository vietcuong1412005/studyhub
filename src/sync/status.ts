import { useSyncExternalStore } from 'react';

export interface SyncStatus {
  /** loading: đang tải phần đăng nhập. off: chưa đăng nhập. */
  state: 'loading' | 'off' | 'syncing' | 'on' | 'offline' | 'error';
  email: string;
  /** Lần đồng bộ xong gần nhất */
  at: number;
}

let status: SyncStatus = { state: 'loading', email: '', at: 0 };
const listeners = new Set<() => void>();

export function setSync(patch: Partial<SyncStatus>) {
  status = { ...status, ...patch };
  listeners.forEach((listener) => listener());
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => status
  );
}

/** Thư viện Firebase khá nặng nên chỉ tải khi đã đăng nhập hoặc khi mở Cài đặt */
let engine: Promise<typeof import('./engine')> | undefined;
export function loadSync() {
  engine ??= import('./engine').catch((error: unknown) => {
    engine = undefined;
    setSync({ state: 'error' });
    throw error;
  });
  return engine;
}

/** Gọi khi mở mỗi trang: máy đã đăng nhập thì tự đồng bộ */
export function startSync() {
  try {
    if (localStorage.getItem('study-hub-sync-on')) loadSync().catch(() => {});
  } catch {
    // Trình duyệt chặn bộ nhớ thì không đồng bộ
  }
}
