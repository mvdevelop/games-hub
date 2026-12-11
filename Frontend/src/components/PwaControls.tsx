import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaDownload, FaWiOff, FaCheck } from 'react-icons/fa6';

/**
 * Controles de PWA:
 * - banner de "offline" quando a rede cai
 * - prompt de instalação do app (antes do `beforeinstallprompt`)
 */
export default function PwaControls() {
  const { t } = useTranslation();
  const [offline, setOffline] = useState(false);
  const [install, setInstall] = useState<(() => void) | null>(null);

  // estado de rede
  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    setOffline(!navigator.onLine);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // prompt de instalação (Chrome/Edge/Safari-iOS)
  useEffect(() => {
    const onBeforeInstall = (e: Event): void => {
      e.preventDefault();
      const evt = e as unknown as { prompt: () => Promise<void> };
      setInstall(() => () => void evt.prompt());
    };
    const onInstalled = (): void => setInstall(null);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  return (
    <>
      {offline && (
        <div
          className="offline-banner"
          role="status"
          aria-live="polite"
        >
          <FaWiOff size={14} />
          <span>{t('pwa.offline')}</span>
        </div>
      )}

      {!offline && install && (
        <button
          type="button"
          onClick={install}
          className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105"
        >
          <FaDownload size={14} />
          <span className="sr-only">Instalar</span>
          Install
        </button>
      )}

      {!offline && !install && (
        <span className="hidden" aria-hidden>
          <FaCheck />
        </span>
      )}
    </>
  );
}
