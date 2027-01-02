import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  connectAuthEmulator,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  signInWithCredential,
  signInWithPopup,
  signOut as authSignOut,
  type User,
} from 'firebase/auth';
import { collection, connectFirestoreEmulator, doc, getDocs, getFirestore, query, runTransaction, serverTimestamp, Timestamp, where } from 'firebase/firestore/lite';
import { DEFAULTS, pick, put, QUIET_KEYS, SYNC_KEYS } from './keys';
import { isEmpty, merge, same, type Json } from './merge';
import { setSync } from './status';

// Mã này vốn công khai trong mọi web dùng Firebase. Dữ liệu được bảo vệ bằng Rules: mỗi tài khoản chỉ đọc và ghi được phần của mình.
const app = initializeApp({
  apiKey: 'AIzaSyA9eQpNlZDSUI3I3UN7N1U5leUkyz-fONE',
  authDomain: 'website-24186.firebaseapp.com',
  projectId: 'website-24186',
  storageBucket: 'website-24186.firebasestorage.app',
  messagingSenderId: '255265104618',
  appId: '1:255265104618:web:567edfc871758d79606d93',
});
const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  popupRedirectResolver: browserPopupRedirectResolver,
});
auth.languageCode = 'vi';
const db = getFirestore(app);

const EMULATOR = import.meta.env.VITE_SYNC_EMULATOR === '1';
if (EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

const CHECK_MS = 3_000;
const PULL_MS = 30_000;
const QUIET_MS = 60_000;
/** Firestore giới hạn 1 MB mỗi mục */
const MAX_LENGTH = 900_000;

type Base = Record<string, Json>;

let user: User | null = null;
let base: Base = {};
let cursor: Timestamp | null = null;
let lastPull = 0;
let lastQuiet = 0;
let running = false;
/** Chuỗi đã so và thấy không có gì mới, để khỏi đọc lại mỗi vài giây */
const checked = new Map<string, string | null>();

const baseKey = () => `study-hub-sync-${user?.uid}`;

/** undefined: chưa có gì. Chuỗi hỏng thì ném lỗi, không coi là đã xóa. */
function read(key: string): Json | undefined {
  const raw = localStorage.getItem(key);
  return raw === null ? undefined : (JSON.parse(raw) as Json);
}

function write(key: string, value: Json) {
  const next = JSON.stringify(value);
  const previous = localStorage.getItem(key);
  if (next === previous) return;
  localStorage.setItem(key, next);
  // Trình duyệt chỉ báo cho tab khác, nên tự báo cho trang đang mở
  window.dispatchEvent(new StorageEvent('storage', { key, oldValue: previous, newValue: next, storageArea: localStorage }));
}

/** Phần đồng bộ được của khóa; khóa vừa bị xóa thì coi như rỗng */
function mineOf(key: string): Json | undefined {
  const value = read(key);
  if (value !== undefined) return pick(key, value);
  const old = base[key];
  if (old === undefined) return undefined;
  return Array.isArray(old) ? [] : typeof old === 'object' && old !== null ? {} : null;
}

function isDirty(key: string): boolean {
  const raw = localStorage.getItem(key);
  if (checked.has(key) && checked.get(key) === raw) return false;
  const mine = mineOf(key);
  const dirty = key in base ? !same(mine, base[key]) : !isEmpty(mine) && !same(mine, DEFAULTS[key]);
  if (!dirty) checked.set(key, raw);
  return dirty;
}

/** Ghi kết quả vào máy, giữ cả những gì người học vừa làm trong lúc chờ mạng */
function settle(key: string, before: Json | undefined, result: Json) {
  const now = mineOf(key);
  const next = same(now, before) ? result : (merge(key, before, now, result) ?? result);
  if (!same(next, now)) write(key, put(key, read(key), next));
  base[key] = result;
  localStorage.setItem(baseKey(), JSON.stringify(base));
  checked.delete(key);
}

async function pull(uid: string) {
  const all = collection(db, 'users', uid, 'data');
  const found = await getDocs(cursor ? query(all, where('at', '>', cursor)) : all);
  for (const item of found.docs) {
    const { value, at } = item.data() as { value: string; at: Timestamp };
    if (!cursor || at.toMillis() > cursor.toMillis()) cursor = at;
    const key = item.id;
    if (!SYNC_KEYS.includes(key)) continue;
    const theirs = JSON.parse(value) as Json;
    const mine = mineOf(key);
    // Máy này cũng vừa sửa thì để push gộp
    if (!isDirty(key) && !same(theirs, mine)) settle(key, mine, theirs);
    else if (same(theirs, mine) && !same(theirs, base[key])) settle(key, mine, theirs);
  }
}

async function push(uid: string, key: string) {
  const mine = mineOf(key);
  const target = doc(db, 'users', uid, 'data', key);
  const result = await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(target);
    const theirs = snapshot.exists() ? (JSON.parse(snapshot.data().value as string) as Json) : undefined;
    const merged = merge(key, base[key] ?? DEFAULTS[key], mine, theirs) ?? null;
    if (!same(merged, theirs)) {
      const value = JSON.stringify(merged);
      if (value.length > MAX_LENGTH) return undefined;
      transaction.set(target, { value, at: serverTimestamp() });
    }
    return merged;
  });
  if (result === undefined) checked.set(key, localStorage.getItem(key));
  else settle(key, mine, result);
}

async function cycle(force: boolean) {
  const uid = user?.uid;
  if (!uid || running) return;
  running = true;
  try {
    // Nhiều tab cùng mở thì lần lượt từng tab, để số đếm không bị cộng hai lần
    const work = async () => {
      base = JSON.parse(localStorage.getItem(baseKey()) ?? '{}') as Base;
      const now = Date.now();
      const quiet = force || now - lastQuiet > QUIET_MS;
      if (force || now - lastPull > PULL_MS) {
        await pull(uid);
        lastPull = now;
      }
      for (const key of SYNC_KEYS) {
        if (user?.uid !== uid) return;
        if ((quiet || !QUIET_KEYS.includes(key)) && isDirty(key)) await push(uid, key);
      }
      if (quiet) lastQuiet = now;
    };
    if (navigator.locks) await navigator.locks.request('study-hub-sync', work);
    else await work();
    if (user?.uid === uid) setSync({ state: 'on', at: Date.now() });
  } catch (error) {
    console.error('Đồng bộ lỗi:', error);
    lastPull = Date.now();
    if (user?.uid === uid) setSync({ state: navigator.onLine ? 'error' : 'offline' });
  } finally {
    running = false;
  }
}

const needsCycle = () => Date.now() - lastPull > PULL_MS || SYNC_KEYS.some((key) => !QUIET_KEYS.includes(key) && isDirty(key));

window.setInterval(() => {
  if (!user || document.visibilityState !== 'visible' || !navigator.onLine) return;
  try {
    if (needsCycle()) void cycle(false);
  } catch (error) {
    console.error('Đồng bộ lỗi:', error);
  }
}, CHECK_MS);
// Mở lại máy thì lấy bài mới ngay, rời đi thì gửi ngay
document.addEventListener('visibilitychange', () => void cycle(true));
window.addEventListener('online', () => void cycle(true));
window.addEventListener('offline', () => user && setSync({ state: 'offline' }));

onAuthStateChanged(auth, (next) => {
  user = next;
  cursor = null;
  lastPull = 0;
  checked.clear();
  try {
    if (next) localStorage.setItem('study-hub-sync-on', '1');
    else localStorage.removeItem('study-hub-sync-on');
  } catch {
    // Không lưu được thì lần sau đăng nhập lại
  }
  if (!next) return setSync({ state: 'off', email: '', at: 0 });
  setSync({ state: 'syncing', email: next.email ?? '' });
  void cycle(true);
});

export async function signIn() {
  if (EMULATOR) await signInWithCredential(auth, GoogleAuthProvider.credential('{"sub":"1","email":"thu@example.com","email_verified":true}'));
  else {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
  }
}

export async function signOut() {
  await cycle(true);
  await authSignOut(auth);
}
