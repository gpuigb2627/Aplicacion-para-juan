import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Copy,
  Download,
  PlusSquare,
  Share,
  Share2,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'sidebar';
  onNotify?: (msg: string) => void;
}

export function AndroidInstallBanner({ onNotify }: { onNotify?: (msg: string) => void }) {
  const { isAndroid, isInstallable, isInstalled, bannerDismissed, dismissBanner, install } =
    usePWAInstall();

  if (isInstalled || !isAndroid || !isInstallable || bannerDismissed) {
    return null;
  }

  const handleInstallNow = async () => {
    const accepted = await install();
    if (accepted) {
      onNotify?.('Onda instalada en tu dispositivo');
    } else {
      dismissBanner();
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-label="Instalar Onda"
      className="fixed bottom-[max(4.25rem,calc(env(safe-area-inset-bottom)+3.75rem))] left-3 right-3 z-[90] max-w-md mx-auto rounded-2xl bg-[#15171C] border border-[#1DB954]/35 p-4 shadow-2xl flex items-center gap-3"
    >
      <img
        src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
        alt="Icono de Onda"
        className="w-11 h-11 rounded-xl border border-white/10 shrink-0"
      />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-bold text-white leading-tight truncate">
          Instalar Onda
        </div>
        <div className="text-xs text-zinc-400 truncate mt-0.5">
          Acceso directo desde tu pantalla de inicio.
        </div>
      </div>
      <button
        type="button"
        onClick={() => void handleInstallNow()}
        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1DB954] hover:bg-[#1ED760] text-black text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
      >
        Instalar ahora
      </button>
      <button
        type="button"
        onClick={dismissBanner}
        aria-label="Cerrar aviso de instalación"
        className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.08] hover:bg-white/[0.16] text-white shrink-0 transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
    </div>,
    document.body,
  );
}

export function PWAInstallButton({ variant = 'header', onNotify }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isInstalled && guideOpen) {
      setGuideOpen(false);
    }
  }, [isInstalled, guideOpen]);

  useEffect(() => {
    if (!guideOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGuideOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [guideOpen]);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (!isIOS && isInstallable) {
      const accepted = await install();
      if (accepted) {
        onNotify?.('Onda instalada en tu dispositivo');
      }
      return;
    }
    setGuideOpen(true);
  };

  const appUrl =
    typeof window !== 'undefined'
      ? new URL(import.meta.env.BASE_URL, window.location.origin).href
      : '';

  const handleShareOrCopy = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Onda — Música de los 80, 90 y 2000',
          text: 'Escucha clásicos de los 80, 90 y 2000 e instala la app en tu móvil.',
          url: appUrl,
        });
        return;
      } catch {
        // user dismissed share sheet or share unavailable; fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      onNotify?.('Enlace copiado para abrir o compartir en el móvil');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      onNotify?.('Copia la dirección del navegador para abrirla en el móvil');
    }
  };

  const modal = guideOpen
    ? createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
          onClick={() => setGuideOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm max-h-[88dvh] overflow-y-auto rounded-2xl bg-[#15171C] border border-white/15 p-5 sm:p-6 shadow-2xl space-y-5"
          >
            <button
              type="button"
              onClick={() => setGuideOpen(false)}
              aria-label="Cerrar instrucciones de instalación"
              className="absolute top-3.5 right-3.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/[0.1] hover:bg-white/[0.18] text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#1DB954]"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-3 pr-12">
              <img
                src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
                alt="Icono de Onda"
                className="w-12 h-12 rounded-xl border border-white/10 shrink-0"
              />
              <div className="min-w-0">
                <h2
                  id="pwa-install-title"
                  className="text-lg font-bold font-display text-white leading-tight"
                >
                  Instalar Onda
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {isIOS
                    ? 'iPhone y iPad'
                    : isAndroid
                      ? 'Android (Chrome / Edge)'
                      : 'En tu dispositivo'}
                </p>
              </div>
            </div>

            {isIOS ? (
              <div className="rounded-xl bg-[#0B0C0E] border border-white/[0.08] p-4 space-y-3.5">
                <p className="text-sm font-medium text-white text-center leading-snug">
                  Pulsa Compartir - Añadir a pantalla de inicio
                </p>
                <div className="space-y-2.5 text-xs sm:text-sm text-zinc-300">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#1DB954]/15 text-[#1DB954] flex items-center justify-center shrink-0">
                      <Share className="w-4 h-4" />
                    </span>
                    <span>
                      1. Pulsa <strong className="text-white">Compartir</strong> en la barra inferior de Safari.
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#1DB954]/15 text-[#1DB954] flex items-center justify-center shrink-0">
                      <PlusSquare className="w-4 h-4" />
                    </span>
                    <span>
                      2. Elige <strong className="text-white">Añadir a pantalla de inicio</strong> y confirma.
                    </span>
                  </div>
                </div>
              </div>
            ) : isAndroid ? (
              <div className="rounded-xl bg-[#0B0C0E] border border-white/[0.08] p-4 space-y-2 text-xs sm:text-sm text-zinc-300">
                <div className="font-semibold text-[#1DB954]">Android (Chrome)</div>
                <p className="leading-relaxed">
                  Abre el menú <strong className="text-white">⋮</strong> en la esquina superior derecha y pulsa{' '}
                  <strong className="text-white">Instalar aplicación</strong> o{' '}
                  <strong className="text-white">Añadir a pantalla de inicio</strong>.
                </p>
              </div>
            ) : (
              <div className="rounded-xl bg-[#0B0C0E] border border-white/[0.08] p-4 space-y-2 text-xs sm:text-sm text-zinc-300">
                <div className="font-semibold text-[#1DB954]">Cómo instalarla</div>
                <p className="leading-relaxed">
                  En Chrome o Edge usa el icono de instalación en la barra de direcciones, o abre este enlace en tu móvil.
                </p>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleShareOrCopy()}
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#1DB954]" />
                    <span>Enlace copiado</span>
                  </>
                ) : typeof navigator !== 'undefined' && 'share' in navigator ? (
                  <>
                    <Share2 className="w-4 h-4" />
                    <span>Compartir enlace</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copiar enlace</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1DB954] hover:bg-[#1ED760] text-black text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold bg-[#1DB954] hover:bg-[#1ED760] text-black transition-colors whitespace-nowrap"
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>Instalar app móvil</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void handleInstallClick()}
          className="px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors bg-[#1DB954] hover:bg-[#1ED760] text-black"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Instalar app</span>
        </button>
      )}
      {modal}
    </>
  );
}
