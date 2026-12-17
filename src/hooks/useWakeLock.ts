"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseWakeLockResult {
  isSupported: boolean;
  isActive: boolean;
  isEnabled: boolean;
  toggleWakeLock: () => Promise<void>;
}

export function useWakeLock(): UseWakeLockResult {
  const [isSupported, setIsSupported] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [isActive, setIsActive] = useState(false);

  const sentinelRef = useRef<WakeLockSentinel | null>(null);
  const enabledRef = useRef(false);

  useEffect(() => {
    const supported =
      typeof navigator !== "undefined" &&
      "wakeLock" in navigator &&
      typeof navigator.wakeLock?.request === "function";
    setIsSupported(supported);
  }, []);

  const requestLock = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.wakeLock) return false;
    try {
      const sentinel = await navigator.wakeLock.request("screen");
      sentinelRef.current = sentinel;
      setIsActive(true);
      const handleRelease = () => {
        if (sentinelRef.current === sentinel) {
          sentinelRef.current = null;
          setIsActive(false);
        }
      };
      sentinel.addEventListener("release", handleRelease);
      return true;
    } catch {
      setIsActive(false);
      return false;
    }
  }, []);

  const releaseLock = useCallback(async () => {
    const current = sentinelRef.current;
    sentinelRef.current = null;
    setIsActive(false);
    if (current && !current.released) {
      try {
        await current.release();
      } catch {
        // Ignore release errors on hidden tabs
      }
    }
  }, []);

  const toggleWakeLock = useCallback(async () => {
    if (!isSupported) return;
    if (enabledRef.current) {
      enabledRef.current = false;
      setIsEnabled(false);
      await releaseLock();
    } else {
      enabledRef.current = true;
      setIsEnabled(true);
      const ok = await requestLock();
      if (!ok) {
        enabledRef.current = false;
        setIsEnabled(false);
      }
    }
  }, [isSupported, releaseLock, requestLock]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        enabledRef.current &&
        !sentinelRef.current
      ) {
        void requestLock();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      void releaseLock();
    };
  }, [releaseLock, requestLock]);

  return {
    isSupported,
    isActive,
    isEnabled,
    toggleWakeLock,
  };
}
