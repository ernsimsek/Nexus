import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useLocale } from '@/i18n/LocaleProvider';

function ToastNotice({ notice, dismiss }) {
  const { t } = useLocale();
  useEffect(() => {
    const timer = setTimeout(() => dismiss(notice.id), notice.duration || 5000);
    return () => clearTimeout(timer);
  }, [notice.id, notice.duration, dismiss]);
  return (
    <div role="status" className="relative pointer-events-auto rounded-xl border border-white/15 bg-card p-5 pr-10 shadow-lg">
      {notice.title && <div className="font-heading text-sm font-semibold">{notice.title}</div>}
      {notice.description && <p className="mt-1 text-sm text-muted-foreground">{notice.description}</p>}
      {notice.action}
      <button type="button" onClick={() => dismiss(notice.id)} aria-label={t('Close notification')} className="absolute right-2 top-2 rounded p-1 focus-visible:ring-2 focus-visible:ring-nexus-cyan">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-[420px] flex-col gap-2">
      {toasts.filter(notice => notice.open).map(notice => <ToastNotice key={notice.id} notice={notice} dismiss={dismiss} />)}
    </div>
  );
}
