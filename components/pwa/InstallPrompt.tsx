'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Download, Share2, X } from 'lucide-react';

const DISMISS_KEY = 'pwa-install-dismissed-at';
const INSTALLED_KEY = 'pwa-installed';
const NUDGE_DELAY_MS = 18_000;
const DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandaloneDisplay() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

// ── "Already installed?" external store — matchMedia + our own localStorage flag ──
function subscribeInstalled(onChange: () => void) {
  const mql = window.matchMedia('(display-mode: standalone)');
  mql.addEventListener('change', onChange);
  window.addEventListener('appinstalled', onChange);
  return () => {
    mql.removeEventListener('change', onChange);
    window.removeEventListener('appinstalled', onChange);
  };
}
function getInstalledSnapshot() {
  return isStandaloneDisplay() || localStorage.getItem(INSTALLED_KEY) === '1';
}
function getInstalledServerSnapshot() {
  // Assume "already installed" during SSR/first paint — renders nothing
  // instead of flashing the button in, then possibly out, once hydrated.
  return true;
}

// ── "Is this iOS?" — a client-only constant that never changes after mount ──
function subscribeNever() {
  return () => {};
}
function getIosSnapshot() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}
function getIosServerSnapshot() {
  return false;
}

/** Header install button + one-time auto-nudge popover. Hides itself once installed. */
export default function InstallPrompt() {
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null);
  const [canInstall, setCanInstall] = useState(false);
  const [open, setOpen] = useState(false);

  const installed = useSyncExternalStore(subscribeInstalled, getInstalledSnapshot, getInstalledServerSnapshot);
  const iosDevice = useSyncExternalStore(subscribeNever, getIosSnapshot, getIosServerSnapshot);

  useEffect(() => {
    function onBeforeInstall(e: Event) {
      e.preventDefault();
      deferredPrompt.current = e as BeforeInstallPromptEvent;
      setCanInstall(true);
    }
    function onInstalled() {
      localStorage.setItem(INSTALLED_KEY, '1');
      setOpen(false);
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    if (installed) return;
    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
    if (dismissedAt && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS) return;

    const timer = setTimeout(() => setOpen(true), NUDGE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [installed]);

  if (installed || (!canInstall && !iosDevice)) return null;

  async function handleInstallClick() {
    if (deferredPrompt.current) {
      deferredPrompt.current.prompt();
      const { outcome } = await deferredPrompt.current.userChoice;
      if (outcome === 'accepted') {
        localStorage.setItem(INSTALLED_KEY, '1');
      }
      deferredPrompt.current = null;
      setOpen(false);
    } else {
      setOpen((o) => !o);
    }
  }

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setOpen(false);
  }

  return (
    <div className="relative print:hidden">
      <button
        onClick={() => (deferredPrompt.current ? handleInstallClick() : setOpen((o) => !o))}
        className="flex items-center gap-1.5 px-2.5 py-1.5 text-sm text-brand-navy border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
        title="Install as app"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Install App</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="fixed left-3 right-3 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72 z-50 bg-white border border-slate-200 shadow-lg rounded-lg p-4 text-sm">
            <button
              onClick={() => setOpen(false)}
              className="absolute top-2.5 right-2.5 text-slate-300 hover:text-slate-500"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
            <p className="font-semibold text-brand-navy mb-1 pr-5">Install AI Resume Builder</p>

            {iosDevice && !canInstall ? (
              <p className="text-slate-600 leading-relaxed">
                Tap the <Share2 className="inline w-3.5 h-3.5 -mt-0.5 mx-0.5" /> Share icon in Safari,
                then choose <strong>Add to Home Screen</strong>.
              </p>
            ) : (
              <>
                <p className="text-slate-600 mb-3">
                  Get quick, offline-ready access from your home screen — no app store needed.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={handleInstallClick}
                    className="flex-1 bg-brand-navy text-white rounded-md py-1.5 hover:opacity-90 transition-opacity font-medium"
                  >
                    Install
                  </button>
                  <button onClick={dismiss} className="px-3 py-1.5 text-slate-500 hover:text-slate-700">
                    Not now
                  </button>
                </div>
              </>
            )}

            <p className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
              An app by{' '}
              <a
                href="https://cognifixtechnologies.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-700"
              >
                Cognifix Technologies
              </a>
            </p>
          </div>
        </>
      )}
    </div>
  );
}
