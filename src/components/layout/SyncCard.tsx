import { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { loadSync, useSyncStatus } from '../../sync/status';
import { BUTTON, BUTTON_PRIMARY } from './ui';

const MESSAGES: Record<string, string> = {
  'auth/popup-blocked': 'Trình duyệt đã chặn cửa sổ đăng nhập. Hãy cho phép cửa sổ bật lên rồi bấm lại.',
  'auth/network-request-failed': 'Không có mạng. Hãy thử lại sau.',
  'auth/unauthorized-domain': 'Địa chỉ web này chưa được phép đăng nhập trong Firebase.',
  'auth/operation-not-supported-in-this-environment': 'Hãy mở trang này bằng Safari hoặc Chrome rồi đăng nhập.',
};
const CANCELLED = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'];

/** Đăng nhập Google để bài làm tự có ở mọi máy */
export function SyncCard() {
  const { state, email, at } = useSyncStatus();
  const [engine, setEngine] = useState<Awaited<ReturnType<typeof loadSync>> | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);

  // Tải sẵn: Safari chỉ cho mở cửa sổ đăng nhập ngay trong lúc bấm
  useEffect(() => {
    alive.current = true;
    loadSync().then((loaded) => alive.current && setEngine(loaded)).catch(() => {});
    return () => {
      alive.current = false;
    };
  }, []);

  const run = (action: () => Promise<void>) => {
    setMessage('');
    setBusy(true);
    action()
      .catch((error: { code?: string }) => {
        const code = error.code ?? '';
        if (!CANCELLED.includes(code)) setMessage(MESSAGES[code] ?? 'Chưa đăng nhập được. Hãy mở bằng Safari hoặc Chrome rồi thử lại.');
      })
      .finally(() => alive.current && setBusy(false));
  };

  const time = at ? new Date(at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';
  const text = !email
    ? state === 'error'
      ? 'Chưa tải được phần đăng nhập. Hãy kiểm tra mạng rồi mở lại trang.'
      : 'Đăng nhập trên mỗi máy, bài làm sẽ tự có ở mọi máy.'
    : state === 'offline'
      ? 'Đang mất mạng, sẽ đồng bộ khi có mạng lại.'
      : state === 'error'
        ? 'Chưa đồng bộ được, web sẽ tự thử lại.'
        : time
          ? `Đã đồng bộ lúc ${time}`
          : 'Đang đồng bộ…';

  return (
    <section aria-labelledby="sync-title" className="py-4">
      <div className="flex items-center gap-3">
        <RefreshCw className="h-5 w-5 shrink-0" aria-hidden />
        <h2 id="sync-title" className="flex-1 font-medium">
          Đồng bộ giữa các máy
        </h2>
      </div>
      {email && <p className="mt-3 break-all font-medium">{email}</p>}
      <p role="status" className={`${email ? 'mt-1' : 'mt-3'} text-slate-600 dark:text-slate-400`}>
        {text}
      </p>
      {message && <p role="alert" className="mt-2 text-rose-600 dark:text-rose-400">{message}</p>}
      <button
        type="button"
        disabled={!engine || busy || (!email && state === 'loading')}
        onClick={() => engine && run(email ? engine.signOut : engine.signIn)}
        className={`${email ? BUTTON : BUTTON_PRIMARY} mt-4`}
      >
        {email ? 'Đăng xuất' : 'Đăng nhập bằng Google'}
      </button>
    </section>
  );
}
