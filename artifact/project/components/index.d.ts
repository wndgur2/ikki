// 이끼 (Ikki) 디자인 시스템: the optional script (components/bundle.js) assigns window.ds.
// Components themselves are CSS classes (components/bundle.css); see each component's README.

export interface ToastOptions {
  /** Dot colour: "success" (accent), "danger", or "neutral". Default "neutral". */
  tone?: "neutral" | "success" | "danger";
  /** Milliseconds before it leaves. Default 3200. Clicking it closes it at once. */
  timeout?: number;
}

export interface Ds {
  /** Shows a toast in the bottom-right (full width on phones). Returns a function that closes it. */
  toast(message: string, options?: ToastOptions): () => void;
  /** Inserts an element (default: first child) so it enters softly while the elements after it slide down. */
  insert(element: Element, parent: Element, before?: Element | null): Element;
  /** Fades an element out, removes it, and slides its following siblings into the gap (alerts use this). */
  dismiss(element: Element): void;
  /** Fixes the theme ("light" | "dark") and remembers it; null follows the device again. */
  setTheme(theme: "light" | "dark" | null): void;
}

declare global { interface Window { ds: Ds } }
