import { useEffect } from "react";

const CRISP_ID = import.meta.env.VITE_CRISP_WEBSITE_ID as string | undefined;

declare global {
  interface Window {
    $crisp?: unknown[];
    CRISP_WEBSITE_ID?: string;
  }
}

export function LiveChat() {
  useEffect(() => {
    if (!CRISP_ID) return;
    window.$crisp = [];
    window.CRISP_WEBSITE_ID = CRISP_ID;
    const s = document.createElement("script");
    s.src = "https://client.crisp.chat/l.js";
    s.async = true;
    document.head.appendChild(s);
    return () => s.remove();
  }, []);

  return null;
}
