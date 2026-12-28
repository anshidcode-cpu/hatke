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
  const hudWrapperRef = useRef<HTMLDivElement>(null);
  const hudLocationTextRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const exitOverlayRef = useRef<HTMLDivElement>(null);
  const quoteCardRef = useRef<HTMLDivElement>(null);

  // Discrete UI state (never updated frame-by-frame during scroll)
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [mood, setMood] = useState<MoodKey>('golden');
  const [isMobileMode, setIsMobileMode] = useState(false);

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
      const introFade = Math.max(0, 1 - p / 0.14);
      const hudVisible = p > 0.05 && p < 0.78;

      if (sceneLayerRef.current) {
        // The storefront stays behind the closing quote, dimmed rather than faded to nothing,
        // so the last frame of the hero is the shop itself and not an empty cream field.
        const sceneDim = 1 - exitFade * 0.55;
        sceneLayerRef.current.style.opacity = sceneDim.toFixed(3);
        sceneLayerRef.current.style.visibility = 'visible';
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
        introOverlayRef.current.style.opacity = String(introFade);
        introOverlayRef.current.style.visibility = introFade > 0.01 ? 'visible' : 'hidden';
        introOverlayRef.current.style.pointerEvents = introFade > 0.25 ? 'auto' : 'none';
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

  // 5. Publish the empty space at the bottom of the exit panel as a CSS variable so the store
  // content can meet the quote card exactly, in any language and at any viewport height.
  useEffect(() => {
    const measure = () => {
      const panel = exitOverlayRef.current;
      const card = quoteCardRef.current;
      if (!panel || !card) return;
      // offsetTop/offsetHeight are unaffected by the card's animated transform.
      const gap = Math.max(0, panel.clientHeight - (card.offsetTop + card.offsetHeight));
      document.documentElement.style.setProperty('--hero-exit-gap', `${Math.round(gap)}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    // border-box so a change in the card's padding or a wrapping text block both re-measure.
    if (exitOverlayRef.current) observer.observe(exitOverlayRef.current, { box: 'border-box' });
    if (quoteCardRef.current) observer.observe(quoteCardRef.current, { box: 'border-box' });
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [lang]);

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

          {/* Soft Vignettes */}
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/75 via-black/25 to-transparent pointer-events-none z-10" />
          <div className="absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-[#FAF9F6] via-[#FAF9F6]/80 to-transparent pointer-events-none z-10" />
        </div>

        {/* Intro Overlay: Hatke Brand Card */}
        <div
          ref={introOverlayRef}
          className="absolute inset-0 z-10 flex flex-col items-center justify-between p-6 sm:p-10 pointer-events-none will-change-[opacity]"
        >
          {/* Top Badge: Green & Yellow */}
          <div className="mt-4 flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFFFF] border-2 border-[#111827] shadow-[3px_3px_0px_#111827] text-[#111827]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#1F5C3A] animate-ping" />
            <span className="text-[11px] sm:text-xs font-black tracking-wider uppercase font-hatke-body">
              {lang === 'ml' ? 'കേരളത്തിൽ ആരംഭിക്കുന്നു 🌴 • അല്പം വ്യത്യസ്തം' : 'LAUNCHING FIRST IN KERALA 🌴 • DESI AT HEART'}
            </span>
          </div>

          {/* Center Title Card (Official PDF Wordmark Lockup p.13) */}
          <div className="text-center max-w-xl mx-auto px-5 bg-[#F6F2E9]/95 p-6 sm:p-8 rounded-3xl border-3 border-[#111827] shadow-[6px_6px_0px_#111827]">
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[#F4A62A]" />
              <span className="text-[11px] font-black uppercase tracking-widest text-[#1F5C3A] font-hatke-body">
                Har cheez, thoda hatke.
              </span>
              <span className="w-2 h-2 rounded-full bg-[#F4A62A]" />
            </div>
            <img
              src="/brand/wordmark-leaf.png"
              alt="Hatke"
              className="h-14 sm:h-20 w-auto mx-auto object-contain"
            />
            <div className="w-16 h-1.5 bg-[#F4A62A] mx-auto my-3.5 rounded-full" />
            <p className="text-base sm:text-lg font-bold text-[#1F5C3A] font-hatke-body tracking-tight">
              {lang === 'ml'
                ? 'ദിവസേനയുള്ള കണ്ടെത്തലുകൾ, കുറച്ച് വ്യത്യസ്തമായി.'
                : 'Everyday finds, a little different.'}
            </p>
            <p className="mt-2 text-xs sm:text-sm text-[#1A1410]/80 font-medium font-hatke-body">
              {lang === 'ml'
                ? 'സാധനങ്ങൾ വിൽക്കാൻ മാത്രമല്ല, ദൈനംദിന ജീവിതം അല്പം കൂടുതൽ ആസ്വാദ്യകരമാക്കാൻ.'
                : 'A store not just to sell things, but to make the everyday a little more fun.'}
            </p>
          </div>

          {/* Bottom Animated Scroll Cue Button in Mango */}
          <button
            onClick={handleSkipToStore}
            className="mb-6 flex flex-col items-center gap-2 pointer-events-auto cursor-pointer group"
            title="Click to enter Hatke Bazaar"
          >
            <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#1A1410] px-4 py-1.5 rounded-full bg-[#F4A62A] border-2 border-[#111827] shadow-[2.5px_2.5px_0px_#111827] group-hover:bg-[#E09214] transition-colors font-hatke-body">
              <span className="sm:hidden">
                {lang === 'ml' ? 'അങ്ങാടി കാണാൻ തൊടുക / മുകളിലേക്ക് സ്വൈപ്പ് ചെയ്യുക' : 'Tap to enter bazaar / Swipe up'}
              </span>
              <span className="hidden sm:inline">
                {lang === 'ml' ? 'അങ്ങാടി കാണാൻ ക്ലിക്ക് ചെയ്യുക / താഴേക്ക് സ്ക്രോൾ ചെയ്യുക' : 'Click to enter bazaar / Scroll down'}
              </span>
            </span>
            {/* Touch hint on phones, mouse hint from sm up */}
            <div className="sm:hidden flex flex-col items-center gap-1 text-[#1F5C3A]">
              <ArrowDown className="w-5 h-5 stroke-[2.5] rotate-180 animate-bounce" />
              <span className="w-1 h-3 rounded-full bg-[#1F5C3A]/60" />
            </div>
            <div className="hidden sm:flex w-6 h-10 rounded-full border-2 border-[#111827] items-start justify-center p-1 bg-[#FFFFFF] shadow-[2px_2px_0px_#111827]">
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
          className="absolute inset-0 z-30 flex flex-col items-center justify-end px-6 pt-16 pb-[calc(env(safe-area-inset-bottom,0px)+80px)] sm:pb-10 will-change-[opacity]"
          style={{
            opacity: 0,
            visibility: 'hidden',
            pointerEvents: 'none',
            background:
              'linear-gradient(to top, rgba(250,249,246,0.97) 0%, rgba(250,249,246,0.88) 42%, rgba(250,249,246,0.35) 100%)',
          }}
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
