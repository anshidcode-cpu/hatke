'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sun, Sunset, Moon, ShoppingBag, ArrowDown } from 'lucide-react';

export interface HeroProgressInfo {
  progress: number;
  rawProgress: number;
  scrollableDist: number;
  scrollY: number;
  isExited: boolean;
}

interface HeroSectionProps {
  lang?: 'en' | 'ml';
  onProgressUpdate?: (info: HeroProgressInfo) => void;
}

type MoodKey = 'golden' | 'studio' | 'night';

interface BazaarEmbedBridge {
  setScroll: (t: number) => void;
  setSunTime: (hours: number) => void;
  setMood: (mood: MoodKey) => void;
  setPaused: (paused: boolean) => void;
}

type BazaarIframeWindow = Window & {
  __BAZAAR_EMBED__?: BazaarEmbedBridge;
};

export default function HeroSection({ lang = 'en', onProgressUpdate }: HeroSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Direct DOM refs for 60/120fps butter-smooth compositor updates without React re-renders
  const sceneLayerRef = useRef<HTMLDivElement>(null);
  const introOverlayRef = useRef<HTMLDivElement>(null);
  const introLogoRef = useRef<HTMLDivElement>(null);
  const introTopBadgeRef = useRef<HTMLDivElement>(null);
  const introCueRef = useRef<HTMLButtonElement>(null);
  const hudWrapperRef = useRef<HTMLDivElement>(null);
  const hudLocationTextRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const exitOverlayRef = useRef<HTMLDivElement>(null);
  const quoteCardRef = useRef<HTMLDivElement>(null);

  // Discrete UI state (never updated frame-by-frame during scroll)
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [mood, setMood] = useState<MoodKey>('golden');
  const [isMobileMode, setIsMobileMode] = useState(false);

  // Sync mood icon to user's real local time on client mount
  useEffect(() => {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    const realMood: MoodKey =
      h >= 7.0 && h < 16.5 ? 'studio' : (h >= 5.5 && h < 7.0) || (h >= 16.5 && h < 19.0) ? 'golden' : 'night';
    const t = setTimeout(() => setMood(realMood), 0);
    return () => clearTimeout(t);
  }, []);

  // Performance references for frame-rate-independent scroll-driven 3D camera engine
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const scrollableDistRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const lastSceneTRef = useRef(-1);
  const lastZoneRef = useRef(-1);
  const embedPausedRef = useRef(false);
  const langRef = useRef(lang);

  useEffect(() => {
    langRef.current = lang;
    // Sync active HUD zone label immediately if language toggles mid-scroll
    const p = currentProgressRef.current;
    const label =
      p < 0.22
        ? lang === 'ml'
          ? '🌄 ഹട്കെ താഴ്‌വര'
          : '🌄 Hatke Valley'
        : p < 0.48
          ? lang === 'ml'
            ? '🏮 വിളക്കുകളുടെ നിര'
            : '🏮 Lantern Row & Bazaar'
          : p < 0.68
            ? lang === 'ml'
              ? '🌴 ഹട്കെ സ്റ്റോർ മുൻവശം'
              : '🌴 Hatke Storefront'
            : lang === 'ml'
              ? '✨ ഹട്കെയ്ക്കുള്ളിൽ'
              : '✨ Inside Hatke Store';
    if (hudLocationTextRef.current) {
      hudLocationTextRef.current.textContent = label;
    }
  }, [lang]);

  const pushSceneScroll = useCallback((sceneT: number) => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    try {
      const win = iframe.contentWindow as BazaarIframeWindow | null;
      if (!win) return;
      if (win.__BAZAAR_EMBED__) {
        win.__BAZAAR_EMBED__.setScroll(sceneT);
      } else {
        win.postMessage({ type: 'HATKE_SCROLL', progress: sceneT }, window.location.origin);
      }
    } catch {
      // ignore cross-frame lifecycle edge while mounting
    }
  }, []);

  const setEmbedPaused = useCallback((paused: boolean) => {
    if (embedPausedRef.current === paused) return;
    embedPausedRef.current = paused;
    try {
      const win = iframeRef.current?.contentWindow as BazaarIframeWindow | null;
      if (win?.__BAZAAR_EMBED__) {
        win.__BAZAAR_EMBED__.setPaused(paused);
      } else if (win) {
        win.postMessage({ type: 'HATKE_SET_PAUSED', paused }, window.location.origin);
      }
    } catch {
      // ignore
    }
  }, []);

  // 1. Detect viewport mode (portrait mobile vs landscape desktop)
  useEffect(() => {
    const mql = window.matchMedia('(max-width: 767px), (orientation: portrait)');
    const checkOrientation = () => {
      setIsMobileMode(mql.matches);
    };

    checkOrientation();

    const handleMqlChange = (e: MediaQueryListEvent) => {
      setIsMobileMode(e.matches);
    };

    if (mql.addEventListener) {
      mql.addEventListener('change', handleMqlChange);
    } else {
      mql.addListener(handleMqlChange);
    }

    return () => {
      if (mql.removeEventListener) {
        mql.removeEventListener('change', handleMqlChange);
      } else {
        mql.removeListener(handleMqlChange);
      }
    };
  }, []);

  // 2. Listen for WebGL first-frame readiness from embedded Three.js Bazaar scene
  useEffect(() => {
    const handleMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      if (ev.data && typeof ev.data === 'object' && ev.data.type === 'HATKE_READY') {
        setIsSceneReady(true);
        const sceneT = Math.min(1, currentProgressRef.current / 0.78);
        lastSceneTRef.current = sceneT;
        pushSceneScroll(sceneT);
      }
    };

    window.addEventListener('message', handleMessage);

    // Poll briefly in case HATKE_READY fired before listener attached on fast local loads
    const probe = window.setInterval(() => {
      try {
        const win = iframeRef.current?.contentWindow as BazaarIframeWindow | null;
        if (win && win.__BAZAAR_EMBED__) {
          setIsSceneReady(true);
          const sceneT = Math.min(1, currentProgressRef.current / 0.78);
          lastSceneTRef.current = sceneT;
          win.__BAZAAR_EMBED__.setScroll(sceneT);
          window.clearInterval(probe);
        }
      } catch {
        // ignore while loading
      }
    }, 120);

    return () => {
      window.removeEventListener('message', handleMessage);
      window.clearInterval(probe);
    };
  }, [pushSceneScroll]);

  // 3. Scroll tracking across the hero container
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const scrollableDist = rect.height - window.innerHeight;
      scrollableDistRef.current = scrollableDist;
      if (scrollableDist <= 0) return;

      const rawProgress = -rect.top / scrollableDist;
      const clamped = Math.max(0, Math.min(1, rawProgress));
      targetProgressRef.current = clamped;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // 4. Frame-rate-independent rAF loop syncing page scroll -> 3D walk + DOM refs (0 React re-renders)
  useEffect(() => {
    let lastRenderedProgress = -1;
    let lastNow = performance.now();

    const applyVisuals = (p: number) => {
      // Smooth dissolve curve from 3D bazaar -> Hatke Ivory (#FAF9F6) + Brand Quote
      const rawExit = p > 0.72 ? Math.min(1, (p - 0.72) / 0.18) : 0;
      const exitFade = rawExit * rawExit * (3 - 2 * rawExit);
      const quoteT = p > 0.77 ? Math.min(1, (p - 0.77) / 0.14) : 0;
      const quoteEase = quoteT * quoteT * (3 - 2 * quoteT);
      const sceneHidden = p >= 0.94;

      // Scroll 0 -> 0.22: Hatke wordmark zooms & glides smoothly left so the center opens right into the 3D bazaar
      const introT = Math.min(1, p / 0.22);
      const introEase = introT * introT * (3 - 2 * introT);
      const introOpacity = Math.max(0, 1 - Math.pow(introT, 1.3));
      const badgeOpacity = Math.max(0, 1 - p / 0.12);
      const hudVisible = p > 0.16 && p < 0.78;

      if (sceneLayerRef.current) {
        sceneLayerRef.current.style.opacity = sceneHidden ? '0' : String(1 - exitFade);
        sceneLayerRef.current.style.visibility = sceneHidden ? 'hidden' : 'visible';
      }

      if (exitOverlayRef.current) {
        exitOverlayRef.current.style.opacity = String(exitFade);
        exitOverlayRef.current.style.visibility = exitFade > 0.005 ? 'visible' : 'hidden';
        exitOverlayRef.current.style.pointerEvents = quoteEase > 0.6 ? 'auto' : 'none';
      }

      if (quoteCardRef.current) {
        quoteCardRef.current.style.opacity = String(quoteEase);
        const yOffset = (1 - quoteEase) * 20;
        const scale = 0.97 + quoteEase * 0.03;
        quoteCardRef.current.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      }

      if (introOverlayRef.current) {
        introOverlayRef.current.style.opacity = String(introOpacity);
        introOverlayRef.current.style.visibility = introOpacity > 0.01 ? 'visible' : 'hidden';
        introOverlayRef.current.style.pointerEvents = introOpacity > 0.2 ? 'auto' : 'none';
      }

      if (introLogoRef.current) {
        const moveX = -introEase * 44; // glides left out of center
        const moveY = -introEase * 4;
        const zoom = 1 + introEase * 0.72; // smooth zoom-in as user enters
        introLogoRef.current.style.transform = `translate3d(${moveX.toFixed(2)}vw, ${moveY.toFixed(2)}vh, 0) scale(${zoom.toFixed(4)})`;
      }

      if (introTopBadgeRef.current) {
        introTopBadgeRef.current.style.opacity = String(badgeOpacity);
        introTopBadgeRef.current.style.transform = `translate3d(0, ${(-18 * (1 - badgeOpacity)).toFixed(2)}px, 0)`;
      }

      if (introCueRef.current) {
        introCueRef.current.style.opacity = String(badgeOpacity);
        introCueRef.current.style.transform = `translate3d(0, ${(18 * (1 - badgeOpacity)).toFixed(2)}px, 0)`;
      }

      if (hudWrapperRef.current) {
        hudWrapperRef.current.style.opacity = hudVisible ? '1' : '0';
        hudWrapperRef.current.style.pointerEvents = hudVisible ? 'auto' : 'none';
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        progressBarRef.current.style.opacity = sceneHidden ? '0' : '1';
      }

      const zone = p < 0.22 ? 0 : p < 0.48 ? 1 : p < 0.68 ? 2 : 3;
      if (zone !== lastZoneRef.current && hudLocationTextRef.current) {
        lastZoneRef.current = zone;
        const isMl = langRef.current === 'ml';
        hudLocationTextRef.current.textContent =
          zone === 0
            ? isMl
              ? '🌄 ഹട്കെ താഴ്‌വര'
              : '🌄 Hatke Valley'
            : zone === 1
              ? isMl
                ? '🏮 വിളക്കുകളുടെ നിര'
                : '🏮 Lantern Row & Bazaar'
              : zone === 2
                ? isMl
                  ? '🌴 ഹട്കെ സ്റ്റോർ മുൻവശം'
                  : '🌴 Hatke Storefront'
                : isMl
                  ? '✨ ഹട്കെയ്ക്കുള്ളിൽ'
                  : '✨ Inside Hatke Store';
      }

      setEmbedPaused(sceneHidden);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const diff = targetProgressRef.current - currentProgressRef.current;
      // Frame-rate-independent crisp exponential damping (butter smooth on 60Hz, 90Hz, 120Hz)
      const smoothSpeed = isMobileMode ? 18.0 : 24.0;
      const alpha = 1 - Math.exp(-smoothSpeed * dt);

      if (Math.abs(diff) > 0.00012) {
        currentProgressRef.current += diff * alpha;
      } else {
        currentProgressRef.current = targetProgressRef.current;
      }

      const p = currentProgressRef.current;
      if (Math.abs(p - lastRenderedProgress) > 0.00025) {
        lastRenderedProgress = p;
        applyVisuals(p);

        if (onProgressUpdate) {
          onProgressUpdate({
            progress: p,
            rawProgress: targetProgressRef.current,
            scrollableDist: scrollableDistRef.current,
            scrollY: window.scrollY,
            isExited: p >= 0.92,
          });
        }
      }

      // Map 0..0.78 page scroll -> full 0..1.00 3D flight + bazaar alley walk + Hatke counter interior
      const sceneT = Math.max(0, Math.min(1, p / 0.78));
      if (Math.abs(sceneT - lastSceneTRef.current) > 0.00025) {
        lastSceneTRef.current = sceneT;
        pushSceneScroll(sceneT);
      }

      rafIdRef.current = requestAnimationFrame(loop);
    };

    applyVisuals(currentProgressRef.current);
    rafIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [isMobileMode, onProgressUpdate, pushSceneScroll, setEmbedPaused]);

  const cycleMood = () => {
    const order: MoodKey[] = ['golden', 'studio', 'night'];
    const next = order[(order.indexOf(mood) + 1) % order.length];
    setMood(next);
    try {
      const win = iframeRef.current?.contentWindow as BazaarIframeWindow | null;
      if (win?.__BAZAAR_EMBED__) {
        win.__BAZAAR_EMBED__.setMood(next);
      } else if (win) {
        win.postMessage({ type: 'HATKE_SET_MOOD', mood: next }, window.location.origin);
      }
    } catch {
      // ignore
    }
  };

  const handleSkipToStore = () => {
    const categorySection = document.getElementById('categories');
    if (categorySection) {
      categorySection.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: window.innerHeight * 2.8, behavior: 'smooth' });
    }
  };

  return (
    <div
      ref={containerRef}
      id="hero-scroll-container"
      className="relative h-[280vh] sm:h-[320vh] bg-[#FAF9F6]"
    >
      {/* Sticky Fullscreen Viewport Layer */}
      <div className="sticky top-0 h-screen h-[100dvh] w-full overflow-hidden flex items-center justify-center bg-[#FAF9F6] select-none z-20">
        {/* 3D Bazaar Scene + Soft Atmospheric Vignettes (fades cleanly to #FAF9F6 at scroll end) */}
        <div
          ref={sceneLayerRef}
          className="absolute inset-0 bg-[#111827] will-change-[opacity]"
        >
          {/* Loading Skeleton */}
          {!isSceneReady && (
            <div className="absolute inset-0 z-0 flex flex-col items-center justify-center bg-[#FAF9F6]">
              <div className="relative w-16 h-16 sm:w-20 sm:h-20">
                <div className="absolute inset-0 rounded-full border-4 border-[#1F5C3A]/30 animate-ping"></div>
                <div className="w-full h-full rounded-full border-4 border-[#1F5C3A] border-t-transparent animate-spin"></div>
              </div>
              <p className="mt-4 text-xs tracking-wider uppercase font-hatke-body font-bold text-[#111827]">
                {lang === 'ml' ? 'ഹട്കെ അങ്ങാടി ഒരുങ്ങുന്നു...' : 'Opening Hatke Bazaar...'}
              </p>
            </div>
          )}

          {/* Live Scroll-Driven Three.js 3D Bazaar Scene */}
          <iframe
            ref={iframeRef}
            src="/bazaar-3d.html?embed=1"
            title="Hatke Bazaar Interactive 3D Walkthrough"
            className={`relative z-0 w-full h-full border-0 pointer-events-none transition-opacity duration-500 ${
              isSceneReady ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => {
              const win = iframeRef.current?.contentWindow as BazaarIframeWindow | null;
              if (win?.__BAZAAR_EMBED__) {
                setIsSceneReady(true);
                const sceneT = Math.min(1, currentProgressRef.current / 0.78);
                lastSceneTRef.current = sceneT;
                win.__BAZAAR_EMBED__.setScroll(sceneT);
              }
            }}
          />

          {/* Subtle Top Scrim Only (100% edge-to-edge fullscreen 3D canvas) */}
          <div className="absolute top-0 left-0 right-0 h-28 bg-gradient-to-b from-black/50 via-black/15 to-transparent pointer-events-none z-10" />
        </div>

        {/* Fullscreen Intro Overlay: Borderless Official Hatke Lockup over 3D Bazaar */}
        <div
          ref={introOverlayRef}
          className="absolute inset-0 z-10 flex flex-col items-center justify-between px-4 sm:px-10 py-6 sm:py-9 pointer-events-none will-change-[opacity]"
        >
          {/* Top Badge */}
          <div
            ref={introTopBadgeRef}
            className="mt-1 sm:mt-2 flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F6F2E9]/95 border-2 border-[#111827] shadow-[3px_3px_0px_#111827] text-[#111827] will-change-[transform,opacity]"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#1F5C3A] animate-ping" />
            <span className="text-[11px] sm:text-xs font-black tracking-wider uppercase font-hatke-body">
              {lang === 'ml' ? 'കേരളത്തിൽ ആരംഭിക്കുന്നു 🌴 • അല്പം വ്യത്യസ്തം' : 'LAUNCHING FIRST IN KERALA 🌴 • DESI AT HEART'}
            </span>
          </div>

          {/* Center Fullscreen Hatke Wordmark (Zooms & glides left as user scrolls into center of 3D Bazaar) */}
          <div
            ref={introLogoRef}
            className="text-center max-w-2xl mx-auto px-4 py-3 will-change-transform"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F6F2E9]/90 border border-[#111827]/30 backdrop-blur-xs mb-3 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#F4A62A]" />
              <span className="text-[11px] font-black uppercase tracking-widest text-[#1F5C3A] font-hatke-body">
                Har cheez, thoda hatke.
              </span>
              <span className="w-2 h-2 rounded-full bg-[#F4A62A]" />
            </div>

            <div className="relative flex justify-center">
              <img
                src="/brand/wordmark-leaf.png"
                alt="Hatke"
                className="h-20 sm:h-28 md:h-32 w-auto mx-auto object-contain drop-shadow-[0_6px_18px_rgba(246,242,233,0.92)]"
              />
            </div>

            <div className="w-20 h-1.5 bg-[#F4A62A] border border-[#111827] mx-auto my-3.5 rounded-full shadow-xs" />

            <p className="inline-block px-4 py-1.5 rounded-full bg-[#F6F2E9]/90 backdrop-blur-xs border border-[#111827]/20 text-sm sm:text-lg font-black text-[#1F5C3A] font-hatke-body tracking-tight shadow-sm">
              {lang === 'ml'
                ? 'ദിവസേനയുള്ള കണ്ടെത്തലുകൾ, കുറച്ച് വ്യത്യസ്തമായി.'
                : 'Everyday finds, a little different.'}
            </p>
          </div>

          {/* Bottom Animated Scroll Cue Button in Mango */}
          <button
            ref={introCueRef}
            onClick={handleSkipToStore}
            className="mb-3 sm:mb-5 flex flex-col items-center gap-2 pointer-events-auto cursor-pointer group will-change-[transform,opacity]"
            title="Click to enter Hatke Bazaar"
          >
            <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#1A1410] px-4 py-1.5 rounded-full bg-[#F4A62A] border-2 border-[#111827] shadow-[2.5px_2.5px_0px_#111827] group-hover:bg-[#E09214] transition-colors font-hatke-body">
              {lang === 'ml' ? 'അങ്ങാടി കാണാൻ ക്ലിക്ക് ചെയ്യുക / താഴേക്ക് സ്ക്രോൾ ചെയ്യുക' : 'Click to enter bazaar / Scroll down'}
            </span>
            <div className="w-6 h-10 rounded-full border-2 border-[#111827] flex items-start justify-center p-1 bg-[#FFFFFF] shadow-[2px_2px_0px_#111827]">
              <div className="w-1.5 h-2.5 rounded-full bg-[#1F5C3A] animate-bounce" />
            </div>
          </button>
        </div>

        {/* Persistent Desi HUD */}
        <div
          ref={hudWrapperRef}
          className="absolute top-4 left-4 right-4 flex items-center justify-between z-20 font-hatke-body transition-opacity duration-200"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F6F2E9] border-2 border-[#111827] text-[#1A1410] text-xs font-bold shadow-[2px_2px_0px_#111827]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1F5C3A] animate-pulse" />
            <span ref={hudLocationTextRef}>
              {lang === 'ml' ? '🌄 ഹട്കെ താഴ്‌വര' : '🌄 Hatke Valley'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={cycleMood}
              aria-label="Cycle bazaar time of day lighting"
              className="p-2.5 rounded-full bg-[#F6F2E9] border-2 border-[#111827] text-[#1A1410] hover:bg-[#F4A62A] shadow-[2px_2px_0px_#111827] active:translate-x-[1px] active:translate-y-[1px] transition-colors cursor-pointer"
              title={
                mood === 'golden'
                  ? 'Sunset Mode (Click for Daylight)'
                  : mood === 'studio'
                    ? 'Daylight Mode (Click for Night)'
                    : 'Night Mode (Click for Sunset)'
              }
            >
              {mood === 'golden' ? (
                <Sunset className="w-4 h-4 text-[#1F5C3A]" />
              ) : mood === 'studio' ? (
                <Sun className="w-4 h-4 text-[#D97706]" />
              ) : (
                <Moon className="w-4 h-4 text-[#1A1410]" />
              )}
            </button>

            <button
              onClick={handleSkipToStore}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4A62A] border-2 border-[#111827] text-[#1A1410] text-xs font-black tracking-wide shadow-[2.5px_2.5px_0px_#111827] hover:bg-[#E09214] active:translate-x-[1px] active:translate-y-[1px] transition-colors cursor-pointer font-hatke-body"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{lang === 'ml' ? 'ഷോപ്പിലേക്ക്' : 'Skip to Store'}</span>
            </button>
          </div>
        </div>

        {/* Bottom Progress Line in Mango (GPU scaleX transform) */}
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#111827] z-20 pointer-events-none">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#F4A62A] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* End-of-Scroll Hatke Coconut (#F6F2E9) Canvas + Official Brand Quote */}
        <div
          ref={exitOverlayRef}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 pt-16 pb-10 bg-[#FAF9F6] will-change-[opacity]"
          style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}
        >
          <div
            ref={quoteCardRef}
            className="max-w-3xl mx-auto text-center will-change-[transform,opacity]"
            style={{ opacity: 0 }}
          >
            <div className="flex items-center justify-center gap-3 mb-5">
              <img
                src="/brand/k-symbol-mango.png"
                alt="Hatke"
                className="w-10 h-10 object-contain"
              />
              <img
                src="/brand/wordmark-leaf.png"
                alt="Hatke"
                className="h-7 sm:h-8 w-auto object-contain"
              />
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-5 rounded-full bg-[#F4A62A] border-2 border-[#111827] shadow-[3px_3px_0px_#111827]">
              <span className="w-2 h-2 rounded-full bg-[#1F5C3A]" />
              <span className="text-[11px] sm:text-xs font-black uppercase tracking-[0.18em] text-[#1A1410] font-hatke-body">
                {lang === 'ml' ? 'ഹട്കെ • അല്പം വ്യത്യസ്തം' : 'Har cheez, thoda hatke'}
              </span>
            </div>

            <blockquote className="text-3xl sm:text-5xl md:text-[3.25rem] font-black leading-[1.15] tracking-tight text-[#1A1410] font-hatke-title">
              {lang === 'ml' ? (
                <>
                  “സാധാരണ കാര്യങ്ങൾ എവിടെയും കിട്ടും. ദിവസവും{' '}
                  <span className="text-[#1F5C3A] underline decoration-[#F4A62A] decoration-4 underline-offset-4">
                    പുഞ്ചിരി സമ്മാനിക്കുന്നവ
                  </span>{' '}
                  മാത്രമാണ് ഹട്കെ.”
                </>
              ) : (
                <>
                  “Life has enough ordinary things. Bring home what feels a little more{' '}
                  <span className="text-[#1F5C3A] underline decoration-[#F4A62A] decoration-4 underline-offset-8">
                    hatke
                  </span>
                  .”
                </>
              )}
            </blockquote>

            <div className="w-20 h-1.5 bg-[#F4A62A] border border-[#111827] rounded-full mx-auto my-6" />

            <p className="text-sm sm:text-base font-bold text-[#1A1410]/75 max-w-xl mx-auto font-hatke-body">
              {lang === 'ml'
                ? 'കൈകൊണ്ട് തിരഞ്ഞെടുത്ത നിത്യോപയോഗ വസ്തുക്കൾ — ഓരോന്നും അല്പം വ്യത്യസ്തമായി.'
                : 'Handpicked everyday essentials, playful finds, and keepsakes crafted to brighten ordinary corners.'}
            </p>

            <button
              onClick={handleSkipToStore}
              className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#FFFFFF] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] hover:bg-[#F4A62A] text-[#1A1410] text-xs sm:text-sm font-black uppercase tracking-wider transition-colors cursor-pointer font-hatke-body"
            >
              <span>{lang === 'ml' ? 'ശേഖരം കാണുക' : 'Step Into The Store'}</span>
              <ArrowDown className="w-4 h-4 text-[#1F5C3A] animate-bounce" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
