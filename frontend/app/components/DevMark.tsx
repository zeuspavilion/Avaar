"use client";

import { useEffect } from "react";

const STYLE_ID = "zia-z-mark";

// Replaces only the "N" logo of Next.js's dev tools button with a "Z".
// The button itself stays, so its full menu still works.
const CSS = `
#next-logo > svg { display: none !important; }
#next-logo::after {
  content: "Z";
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 9999px;
  background: #18181b;
  color: #fff;
  font: 700 16px/1 system-ui, Arial, sans-serif;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.2);
}
`;

/** Dev-only: changes the Next.js dev tools button logo from "N" to "Z". */
export default function DevMark() {
  useEffect(() => {
    const apply = () => {
      const root = document.querySelector("nextjs-portal")?.shadowRoot;
      if (!root || root.getElementById(STYLE_ID)) return;
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = CSS;
      root.appendChild(style);
    };

    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, []);

  return null;
}
