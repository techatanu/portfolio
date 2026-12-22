/** Theme storage key and browser-chrome colours, shared by the pre-paint script and the theme button. */
export const THEME_KEY = "theme";
export const THEME_COLOR = { dark: "#120b22", light: "#f2efe6" } as const;
export type Theme = keyof typeof THEME_COLOR;

/**
 * Runs in <head> before first paint: marks the page as scripted and applies the saved theme.
 * If the home page's motion script never starts, `no-anim` shows everything that waits for it.
 */
export const bootScript = `(function(){var h=document.documentElement;h.classList.add("js");try{if(localStorage.getItem("${THEME_KEY}")==="light")h.dataset.theme="light"}catch(e){}setTimeout(function(){if(document.querySelector("[data-home]")&&!h.dataset.motion)h.classList.add("no-anim")},5000)})()`;
