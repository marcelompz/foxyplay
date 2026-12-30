/**
 * Warm-up utility for Render hosted services (Backend + Slot Game).
 * Fires asynchronous, resilient health check pings to wake up any sleeping
 * free-tier containers on Render before the user interacts with games or sports.
 */

let lastWarmedUpAt = 0;
const WARMUP_COOLDOWN_MS = 45 * 1000; // 45 seconds

declare global {
  interface Window {
    __casanova_beacons?: HTMLImageElement[];
  }
}

export function pingSlotImmediate() {
  if (typeof window === 'undefined') return;
  const slotGameBase = process.env.NEXT_PUBLIC_SLOT_URL || 'http://localhost:3001';
  const slotHealthUrl = `${slotGameBase.replace(/\/$/, '')}/health`;
  try {
    fetch(slotHealthUrl, { method: 'GET', cache: 'no-cache' }).catch(() => {});
    if (typeof Image !== 'undefined') {
      window.__casanova_beacons = window.__casanova_beacons || [];
      const beacon = new Image();
      beacon.src = `${slotHealthUrl}?pre=${Date.now()}`;
      window.__casanova_beacons.push(beacon);
      if (window.__casanova_beacons.length > 10) {
        window.__casanova_beacons.splice(0, window.__casanova_beacons.length - 10);
      }
    }
  } catch {}
}

export function warmupServices(force = false) {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (!force && lastWarmedUpAt > 0 && now - lastWarmedUpAt < WARMUP_COOLDOWN_MS) {
    return;
  }
  lastWarmedUpAt = now;

  const backendBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
  const backendHealthUrl = backendBase.includes('/api/v1')
    ? backendBase.replace(/\/api\/v1\/?$/, '/api/health')
    : `${backendBase.replace(/\/$/, '')}/health`;

  const slotGameBase = process.env.NEXT_PUBLIC_SLOT_URL || 'http://localhost:3001';
  const slotHealthUrl = `${slotGameBase.replace(/\/$/, '')}/health`;

  const dispatchWakeup = (url: string, serviceName: string) => {
    try {
      const controller = new AbortController();
      // Render cold starts take 15-45s when sleeping.
      const timeoutId = setTimeout(() => controller.abort(), 60000);

      // Strategy 1: Standard CORS fetch
      fetch(url, {
        method: 'GET',
        cache: 'no-cache',
        signal: controller.signal,
      })
        .then((res) => {
          clearTimeout(timeoutId);
          console.log(`[Warmup] 🚀 Wake-up ping OK for ${serviceName} (Status ${res.status})`);
        })
        .catch((err) => {
          clearTimeout(timeoutId);
          console.log(`[Warmup] Ping dispatched to ${serviceName} (${err.name || 'sent'})`);
        });

      // Strategy 2: Persistent Image beacon (stored on window to prevent GC collection)
      if (typeof Image !== 'undefined') {
        window.__casanova_beacons = window.__casanova_beacons || [];
        const beacon = new Image();
        beacon.src = `${url}?wake=${Date.now()}`;
        window.__casanova_beacons.push(beacon);
        // Keep registry bounded
        if (window.__casanova_beacons.length > 10) {
          window.__casanova_beacons.splice(0, window.__casanova_beacons.length - 10);
        }
      }

      // Strategy 3: navigator.sendBeacon if supported
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        navigator.sendBeacon(`${url}?beacon=${Date.now()}`);
      }
    } catch {
      // Ignore synchronous errors
    }
  };

  // Run immediately on next microtask
  setTimeout(() => {
    dispatchWakeup(backendHealthUrl, 'Backend API');
    dispatchWakeup(slotHealthUrl, 'Slot Game Server');
  }, 0);
}

/**
 * Polls the slot game health endpoint until it responds OK (or times out).
 * Ensures the container is alive before mounting the iframe.
 */
export async function waitForSlotReady(maxWaitMs = 25000): Promise<boolean> {
  if (typeof window === 'undefined') return true;

  const slotGameBase = process.env.NEXT_PUBLIC_SLOT_URL || 'http://localhost:3001';
  const slotHealthUrl = `${slotGameBase.replace(/\/$/, '')}/health`;

  const startTime = Date.now();
  while (Date.now() - startTime < maxWaitMs) {
    try {
      const controller = new AbortController();
      const tid = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(slotHealthUrl, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });
      clearTimeout(tid);
      if (res.ok) {
        return true;
      }
    } catch {
      // Container still booting...
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}
