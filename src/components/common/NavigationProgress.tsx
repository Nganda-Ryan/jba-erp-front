"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

const START_VALUE = 0.08;
/** La barre n’atteint jamais 100% avant la fin réelle de la navigation. */
const CEILING = 0.92;
const TRICKLE_MS = 250;
const GROW_MS = 200;
/** Durée minimale d’affichage : une navigation instantanée reste perceptible. */
const MIN_VISIBLE_MS = 400;
const FADE_MS = 220;
/** Filet de sécurité : une navigation annulée ne doit pas figer la barre. */
const MAX_VISIBLE_MS = 10_000;

type BarState = { value: number; done: boolean };

function locationKey(url: URL | Location) {
  return `${url.pathname}${url.search}`;
}

function NavigationProgressBar() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [bar, setBar] = useState<BarState | null>(null);

  const running = useRef(false);
  const startedAt = useRef(0);
  const committedPath = useRef("");
  const trickleId = useRef(0);
  const startId = useRef(0);
  const finishId = useRef(0);
  const hideId = useRef(0);
  const safetyId = useRef(0);

  const clearTimers = useCallback(() => {
    window.clearInterval(trickleId.current);
    window.clearTimeout(startId.current);
    window.clearTimeout(finishId.current);
    window.clearTimeout(hideId.current);
    window.clearTimeout(safetyId.current);
    trickleId.current = 0;
    startId.current = 0;
    finishId.current = 0;
    hideId.current = 0;
    safetyId.current = 0;
  }, []);

  const finish = useCallback(() => {
    if (!running.current || finishId.current) return;

    const wait = Math.max(0, MIN_VISIBLE_MS - (Date.now() - startedAt.current));
    finishId.current = window.setTimeout(() => {
      running.current = false;
      clearTimers();
      setBar({ value: 1, done: true });
      hideId.current = window.setTimeout(() => setBar(null), GROW_MS + FADE_MS);
    }, wait);
  }, [clearTimers]);

  const start = useCallback(
    (target: string) => {
      if (running.current) return;

      clearTimers();
      running.current = true;
      startedAt.current = Date.now();

      startId.current = window.setTimeout(() => {
        startId.current = 0;
        setBar({ value: START_VALUE, done: false });

        trickleId.current = window.setInterval(() => {
          setBar((prev) =>
            prev && !prev.done
              ? { ...prev, value: prev.value + (CEILING - prev.value) * 0.25 }
              : prev,
          );
        }, TRICKLE_MS);
        safetyId.current = window.setTimeout(finish, MAX_VISIBLE_MS);

        if (committedPath.current === target) finish();
      }, 0);
    },
    [clearTimers, finish],
  );

  useEffect(() => {
    function resolve(target: string | URL | null | undefined) {
      if (target === null || target === undefined) return null;
      let url: URL;
      try {
        url = new URL(target.toString(), window.location.href);
      } catch {
        return null;
      }
      if (url.origin !== window.location.origin) return null;
      return locationKey(url) === locationKey(window.location)
        ? null
        : locationKey(url);
    }

    function onDocumentClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      if (anchor.dataset.disableProgress === "true") return;

      const href = anchor.getAttribute("href");
      if (!href || /^(#|mailto:|tel:|javascript:|blob:)/i.test(href)) return;

      const next = resolve(anchor.href);
      if (next) start(next);
    }

    function onPopState() {
      start(locationKey(window.location));
    }

    function withProgress(method: History["pushState"]): History["pushState"] {
      return function (this: History, data, unused, url) {
        const next = resolve(url);
        if (next) start(next);
        return method.call(this, data, unused, url);
      };
    }

    const { pushState, replaceState } = window.history;
    window.history.pushState = withProgress(pushState);
    window.history.replaceState = withProgress(replaceState);
    document.addEventListener("click", onDocumentClick, true);
    window.addEventListener("popstate", onPopState);

    return () => {
      window.history.pushState = pushState;
      window.history.replaceState = replaceState;
      document.removeEventListener("click", onDocumentClick, true);
      window.removeEventListener("popstate", onPopState);
      clearTimers();
    };
  }, [clearTimers, start]);

  const isInitialRender = useRef(true);
  useEffect(() => {
    committedPath.current = locationKey(window.location);
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }
    finish();
  }, [pathname, search, finish]);

  if (!bar) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100000] h-0.5"
    >
      <div
        className="h-full rounded-r-full bg-primary shadow-[0_0_10px_color-mix(in_srgb,var(--primary)_80%,transparent)]"
        style={{
          width: `${bar.value * 100}%`,
          opacity: bar.done ? 0 : 1,
          transition: bar.done
            ? `width ${GROW_MS}ms ease-out, opacity ${FADE_MS}ms ease-out ${GROW_MS}ms`
            : `width ${GROW_MS}ms ease-out`,
        }}
      />
    </div>
  );
}

/** Barre de progression globale des navigations App Router. */
export default function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressBar />
    </Suspense>
  );
}