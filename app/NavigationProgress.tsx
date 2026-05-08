"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Injects a CSS progress bar directly into the DOM (bypasses React rendering),
 * so it shows reliably even during server action transitions.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const prevPathname = useRef(pathname);

  // ── One-time setup: inject style + bar element ───────────────────────────
  useEffect(() => {
    // Inject styles
    if (!document.getElementById("npb-style")) {
      const style = document.createElement("style");
      style.id = "npb-style";
      style.textContent = `
        #npb {
          position: fixed;
          top: 0; left: 0;
          height: 3px;
          width: 0%;
          z-index: 99999;
          background: linear-gradient(90deg, #3b82f6 0%, #6366f1 50%, #8b5cf6 100%);
          box-shadow: 0 0 12px rgba(99,102,241,0.7);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.15s ease;
        }
        #npb.npb-running {
          opacity: 1;
          animation: npb-crawl 4s cubic-bezier(0.1, 0.4, 0.8, 1) forwards;
        }
        #npb.npb-finishing {
          opacity: 1;
          width: 100% !important;
          animation: none;
          transition: width 0.25s ease, opacity 0.25s ease;
        }
        #npb.npb-done {
          opacity: 0;
          width: 100% !important;
          animation: none;
          transition: opacity 0.3s ease 0.1s;
        }
        @keyframes npb-crawl {
          0%   { width: 8%; }
          20%  { width: 35%; }
          50%  { width: 58%; }
          75%  { width: 72%; }
          90%  { width: 83%; }
          100% { width: 87%; }
        }
        #npb-tip {
          position: fixed;
          top: 0;
          height: 3px;
          width: 80px;
          z-index: 99999;
          background: radial-gradient(ellipse at right, rgba(167,139,250,0.9) 0%, transparent 70%);
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.15s ease;
        }
        #npb-tip.npb-running {
          opacity: 1;
          animation: npb-tip-crawl 4s cubic-bezier(0.1, 0.4, 0.8, 1) forwards;
        }
        @keyframes npb-tip-crawl {
          0%   { left: calc(8% - 80px); }
          20%  { left: calc(35% - 80px); }
          50%  { left: calc(58% - 80px); }
          75%  { left: calc(72% - 80px); }
          90%  { left: calc(83% - 80px); }
          100% { left: calc(87% - 80px); }
        }
      `;
      document.head.appendChild(style);
    }

    // Inject bar elements
    if (!document.getElementById("npb")) {
      const bar = document.createElement("div");
      bar.id = "npb";
      document.body.prepend(bar);
    }
    if (!document.getElementById("npb-tip")) {
      const tip = document.createElement("div");
      tip.id = "npb-tip";
      document.body.prepend(tip);
    }

    let fallback: ReturnType<typeof setTimeout> | null = null;

    function start() {
      const bar = document.getElementById("npb");
      const tip = document.getElementById("npb-tip");
      if (!bar || !tip) return;

      // Reset animation by removing + re-adding class
      bar.className = "";
      tip.className = "";
      // Force reflow so animation restarts
      void bar.offsetWidth;
      bar.className = "npb-running";
      tip.className = "npb-running";

      // Safety fallback: finish after 8s even if pathname never changes
      if (fallback) clearTimeout(fallback);
      fallback = setTimeout(finish, 8000);
    }

    function finish() {
      if (fallback) clearTimeout(fallback);
      const bar = document.getElementById("npb");
      const tip = document.getElementById("npb-tip");
      if (!bar) return;

      bar.className = "npb-finishing";
      if (tip) tip.className = "";

      setTimeout(() => {
        const b = document.getElementById("npb");
        if (b) b.className = "npb-done";
        setTimeout(() => {
          const b2 = document.getElementById("npb");
          if (b2) { b2.className = ""; b2.style.width = ""; }
        }, 400);
      }, 250);
    }

    // Expose so the pathname-change effect can call finish
    (window as any).__npbFinish = finish;
    (window as any).__npbStart  = start;

    // ── Intercept link clicks ─────────────────────────────────────────────
    function handleClick(e: MouseEvent) {
      let el = e.target as HTMLElement | null;
      while (el && el.tagName !== "A") el = el.parentElement;
      if (!el) return;

      const anchor = el as HTMLAnchorElement;
      const href = anchor.href;
      if (!href) return;

      try {
        const url = new URL(href);
        if (url.origin !== window.location.origin) return;
        // Skip same page
        if (url.pathname === window.location.pathname && !url.search) return;
        // Skip hash-only
        if (url.hash && url.pathname === window.location.pathname) return;
      } catch {
        return;
      }

      start();
    }

    // ── Intercept form submissions ────────────────────────────────────────
    function handleSubmit() {
      start();
    }

    document.addEventListener("click",  handleClick,  true);
    document.addEventListener("submit", handleSubmit, true);

    return () => {
      document.removeEventListener("click",  handleClick,  true);
      document.removeEventListener("submit", handleSubmit, true);
      if (fallback) clearTimeout(fallback);
    };
  }, []);

  // ── Finish bar whenever the route changes ─────────────────────────────
  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      (window as any).__npbFinish?.();
    }
  }, [pathname]);

  return null; // renders nothing — bar lives directly in the DOM
}
