import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, Share2, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'sidebar';
  onNotify?: (msg: string) => void;
}

export function PWAInstallButton({ variant = 'header', onNotify }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isInstalled && guideOpen) {
      setGuideOpen(false);
    }
  }, [isInstalled, guideOpen]);

  useEffect(() => {
    if (!guideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGuideOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [guideOpen]);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        onNotify?.('Onda instalada en tu dispositivo');
        return;
      }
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
            className="relative w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#15171C] border border-white/15 p-5 sm:p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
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
                    Instalar Onda en tu móvil
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Úsala como app independiente sin barras del navegador.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                aria-label="Cerrar guía de instalación"
                className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 flex items-center justify-center rounded-xl bg-white/[0.08] hover:bg-white/[0.16] text-white transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#1DB954]"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-zinc-300">
              {isIOS ? (
                <div className="rounded-xl bg-[#0B0C0E] border border-white/[0.08] p-4 space-y-2">
                  <div className="font-semibold text-[#1DB954]">iPhone y iPad (Safari)</div>
                  <p className="leading-relaxed text-zinc-300">
                    1. Pulsa el botón <strong className="text-white">Compartir</strong> en la barra inferior de Safari.
                    <br />
                    2. Desliza y elige <strong className="text-white">Añadir a pantalla de inicio</strong>.
                    <br />
                    3. Confirma tocando <strong className="text-white">Añadir</strong>.
                  </p>
                </div>
              ) : (
                <>
                  <div className="rounded-xl bg-[#0B0C0E] border border-white/[0.08] p-4 space-y-1.5">
                    <div className="font-semibold text-[#1DB954]">Android (Chrome / Edge)</div>
                    <p className="leading-relaxed text-zinc-300">
                      Abre el menú <strong className="text-white">⋮</strong> arriba a la derecha y selecciona{' '}
                      <strong className="text-white">Instalar aplicación</strong> o{' '}
                      <strong className="text-white">Añadir a pantalla de inicio</strong>.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#0B0C0E] border border-white/[0.08] p-4 space-y-1.5">
                    <div className="font-semibold text-white">iPhone / iPad (Safari)</div>
                    <p className="leading-relaxed text-zinc-300">
                      Toca <strong className="text-white">Compartir</strong> en Safari y selecciona{' '}
                      <strong className="text-white">Añadir a pantalla de inicio</strong>.
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-medium text-white">
                  Compartir para que otros la descarguen
                </div>
                <div className="text-[11px] text-zinc-400 truncate mt-0.5">{appUrl}</div>
              </div>
              <button
                type="button"
                onClick={() => void handleShareOrCopy()}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#1DB954] hover:bg-[#1ED760] text-black text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copiado</span>
                  </>
                ) : typeof navigator !== 'undefined' && 'share' in navigator ? (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Compartir</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar enlace</span>
                  </>
                )}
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
          <span>Descargar app móvil</span>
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
