type WindowWithCapacitor = Window & {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    getPlatform?: () => string;
  };
};

/**
 * Lightweight, zero-dependency Capacitor native platform detector.
 * Reads the bridge injected synchronously by Capacitor's Android/iOS WebView
 * so web/PWA entry routes never pull `@capacitor/core` into the initial JS graph.
 */
export function isCapacitorNativePlatform(): boolean {
  if (typeof window === "undefined") return false;

  // SAFETY: Capacitor injects this bridge into its WebView; calls are guarded below.
  const capacitor = Reflect.get(window, "Capacitor") as WindowWithCapacitor["Capacitor"] | undefined;

  try {
    const nativeResult = capacitor?.isNativePlatform?.();

    if (nativeResult === true) return true;
    if (nativeResult === false) return false;
  } catch {
    return false;
  }

  const platform = getCapacitorPlatform();

  return platform === "android" || platform === "ios";
}

export function getCapacitorPlatform(): string {
  if (typeof window === "undefined") return "web";

  // SAFETY: Capacitor injects this bridge into its WebView; optional calls are guarded below.
  const capacitor = Reflect.get(window, "Capacitor") as WindowWithCapacitor["Capacitor"] | undefined;

  try {
    const platform = capacitor?.getPlatform?.();

    return platform ?? "web";
  } catch {
    return "web";
  }
}
