import { ON_DARK, ON_LIGHT } from "./contrast";
import { DEFAULT_MODE, DEFAULT_PRESET, PRESET_IDS, STORAGE_KEYS } from "./presets";

/**
 * Inline script for the root layout <head>. It runs before the first paint and
 * before hydration, and applies the stored mode, preset and custom palette to
 * <html> so the page never flashes the default theme.
 *
 * It must stay self-contained: the luminance maths duplicates `onColor`
 * (contrast.ts), and theme-script.test.ts checks that both agree.
 */
export const themeScript = `(function () {
  var root = document.documentElement;
  var presets = ${JSON.stringify(PRESET_IDS)};
  var hex = /^#[0-9a-f]{6}$/i;
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function lum(h) {
    var out = 0, w = [0.2126, 0.7152, 0.0722];
    for (var i = 0; i < 3; i++) {
      var c = parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) / 255;
      out += w[i] * (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    }
    return out;
  }
  function ratio(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  var mode = read(${JSON.stringify(STORAGE_KEYS.mode)});
  if (mode !== "dark" && mode !== "light") {
    var light = false;
    try { light = matchMedia("(prefers-color-scheme: light)").matches; } catch (e) {}
    mode = light ? "light" : ${JSON.stringify(DEFAULT_MODE)};
  }
  var preset = read(${JSON.stringify(STORAGE_KEYS.preset)});
  if (presets.indexOf(preset) < 0) preset = ${JSON.stringify(DEFAULT_PRESET)};
  root.setAttribute("data-theme", mode);
  root.setAttribute("data-preset", preset);
  root.style.colorScheme = mode;
  try {
    var c = JSON.parse(read(${JSON.stringify(STORAGE_KEYS.custom)}) || "null");
    if (c && hex.test(c.primary) && hex.test(c.brand2) && hex.test(c.brand3)) {
      var fg = ratio(c.primary, "${ON_DARK}") >= ratio(c.primary, "${ON_LIGHT}") ? "${ON_DARK}" : "${ON_LIGHT}";
      root.style.setProperty("--primary", c.primary);
      root.style.setProperty("--primary-foreground", fg);
      root.style.setProperty("--brand-2", c.brand2);
      root.style.setProperty("--brand-3", c.brand3);
    }
  } catch (e) {}
})();`;
