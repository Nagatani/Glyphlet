import { useEffect, useRef, useState, type ReactNode } from 'react';
import { XIcon } from '../lib/react';

/** コピーや保存の結果を、しばらく表示する。 */
export function useStatus() {
  const [status, setStatus] = useState({ message: '', failed: false });
  useEffect(() => {
    if (!status.message) return;
    const timer = setTimeout(() => setStatus({ message: '', failed: false }), 3000);
    return () => clearTimeout(timer);
  }, [status]);

  const run = async (action: () => void | Promise<void>, done: string, failure: string) => {
    try {
      await action();
      setStatus({ message: done, failed: false });
    } catch {
      setStatus({ message: failure, failed: true });
    }
  };
  const copy = (text: string, what: string) =>
    run(
      () => navigator.clipboard.writeText(text),
      `${what}をコピーしました`,
      'コピーできませんでした。ブラウザのクリップボード権限を確認してください',
    );
  const view = (
    <p className={status.failed ? 'status is-failed' : 'status'} role="status">
      {status.message}
    </p>
  );
  return { run, copy, view };
}

/** 詳細画面の枠。外側を押すか Esc で閉じる。 */
export function Dialog({ title, name, onClose, children }: { title: string; name: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby="dialog-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && ref.current?.close()}
    >
      <div className="dialog-body">
        <header className="dialog-head">
          <div>
            <h2 id="dialog-title">{title}</h2>
            <code>{name}</code>
          </div>
          <button type="button" className="icon-button" aria-label="閉じる" onClick={() => ref.current?.close()}>
            <XIcon size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
