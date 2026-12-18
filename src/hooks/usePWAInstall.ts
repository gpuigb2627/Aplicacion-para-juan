import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_SESSION_KEY = 'onda_pwa_banner_dismissed';

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function detectPlatform(): { isIOS: boolean; isAndroid: boolean } {
  if (typeof window === 'undefined') return { isIOS: false, isAndroid: false };
  const ua = window.navigator.userAgent.toLowerCase();
  const navWithUAData = window.navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const uaPlatform = navWithUAData.userAgentData?.platform?.toLowerCase() ?? '';
  const isAndroid = ua.includes('android') || uaPlatform.includes('android');
  const isIPadOS =
    !isAndroid &&
    window.navigator.platform === 'MacIntel' &&
    window.navigator.maxTouchPoints > 1;
  const isIOS = !isAndroid && (/iphone|ipad|ipod/.test(ua) || isIPadOS);
  return { isIOS, isAndroid };
}

// Capture beforeinstallprompt globally so we never miss it before React mounts
// and share it across header, sidebar, and the automatic Android banner.
let sharedDeferredPrompt: BeforeInstallPromptEvent | null = null;
let sharedInstalled = detectStandalone();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    sharedDeferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    sharedInstalled = true;
    sharedDeferredPrompt = null;
    notifyListeners();
  });

  const standaloneQuery = window.matchMedia('(display-mode: standalone)');
  if (standaloneQuery.addEventListener) {
    standaloneQuery.addEventListener('change', () => {
      sharedInstalled = detectStandalone();
      if (sharedInstalled) {
        sharedDeferredPrompt = null;
      }
      notifyListeners();
    });
  }
}

export function isInstallBannerDismissed(): boolean {
  try {
    return sessionStorage.getItem(DISMISS_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function dismissInstallBanner(): void {
  try {
    sessionStorage.setItem(DISMISS_SESSION_KEY, '1');
  } catch {
    // ignore storage errors
  }
  notifyListeners();
}

export function usePWAInstall() {
  const [, setTick] = useState(0);
  const [{ isIOS, isAndroid }] = useState(() => detectPlatform());

  useEffect(() => {
    const sync = () => setTick((t) => t + 1);
    listeners.add(sync);
    const nextInstalled = detectStandalone();
    if (nextInstalled !== sharedInstalled) {
      sharedInstalled = nextInstalled;
      sync();
    }
    return () => {
      listeners.delete(sync);
    };
  }, []);

  const install = async (): Promise<boolean> => {
    const promptEvent = sharedDeferredPrompt;
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    sharedDeferredPrompt = null;
    if (outcome === 'accepted') {
      sharedInstalled = true;
      notifyListeners();
      return true;
    }
    notifyListeners();
    return false;
  };

  return {
    isInstallable: !sharedInstalled && sharedDeferredPrompt !== null,
    isInstalled: sharedInstalled,
    isIOS,
    isAndroid,
    isMobile: isIOS || isAndroid,
    install,
    bannerDismissed: isInstallBannerDismissed(),
    dismissBanner: dismissInstallBanner,
  };
}
