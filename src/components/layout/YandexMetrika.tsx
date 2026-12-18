"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { enableGoals } from "../../lib/metrikaGoals";

const counter = 110061961;
type Call = [number, "init" | "hit" | "reachGoal", ...unknown[]];
type Metrika = ((...args: Call) => void) & { a?: Call[]; l?: number };

function loadMetrika(): Metrika {
  const target = window as Window & { ym?: Metrika };
  if (target.ym) return target.ym;
  const queue: Metrika = (...args) => { (queue.a ??= []).push(args); };
  queue.l = Date.now();
  target.ym = queue;
  const script = document.createElement("script");
  script.src = "https://mc.yandex.ru/metrika/tag.js?id=" + counter;
  script.async = true;
  document.head.appendChild(script);
  return queue;
}

// CookieBanner mounts this component only after consent.
export default function YandexMetrika() {
  const pathname = usePathname();
  const previous = useRef("");
  useEffect(() => {
    if (!pathname || !["klimat365.ru", "www.klimat365.ru", "klimat365.vercel.app"].includes(location.hostname)) return;
    const url = location.href.split("#")[0];
    if (previous.current === url) return;
    const ym = loadMetrika();
    if (previous.current) {
      ym(counter, "hit", url, { referer: previous.current, title: document.title });
    } else {
      ym(counter, "init", {
        ssr: true,
        referrer: document.referrer,
        url,
        webvisor: true,
        clickmap: true,
        ecommerce: "dataLayer",
        accurateTrackBounce: true,
        trackLinks: true,
      });
    }
    previous.current = url;
  }, [pathname]);
  useEffect(() => {
    if (!previous.current) return;
    // The loaded tag may replace the initial queue function.
    return enableGoals(goal => {
      const target = window as Window & { ym?: Metrika };
      target.ym?.(counter, "reachGoal", goal);
    });
  }, [pathname]);
  return null;
}
