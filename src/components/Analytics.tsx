import { useEffect } from "react";

const GA_ID = import.meta.env.VITE_GA_ID as string | undefined;
const PLAUSIBLE_DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined;

export function Analytics() {
  useEffect(() => {
    if (PLAUSIBLE_DOMAIN) {
      const s = document.createElement("script");
      s.defer = true;
      s.dataset.domain = PLAUSIBLE_DOMAIN;
      s.src = "https://plausible.io/js/script.js";
      document.head.appendChild(s);
      return () => s.remove();
    }
    if (GA_ID) {
      const g = document.createElement("script");
      g.async = true;
      g.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
      document.head.appendChild(g);
      const inline = document.createElement("script");
      inline.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`;
      document.head.appendChild(inline);
      return () => {
        g.remove();
        inline.remove();
      };
    }
  }, []);

  return null;
}
