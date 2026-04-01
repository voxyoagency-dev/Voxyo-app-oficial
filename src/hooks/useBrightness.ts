import { useEffect, useRef } from 'react';
import * as Brightness from 'expo-brightness';

export const useBrightness = (maxBrightness: boolean) => {
  const originalBrightness = useRef<number | null>(null);

  useEffect(() => {
    if (maxBrightness) {
      (async () => {
        try {
          const current = await Brightness.getBrightnessAsync();
          originalBrightness.current = current;
          await Brightness.setBrightnessAsync(1);
        } catch {}
      })();
    }

    return () => {
      if (originalBrightness.current !== null) {
        Brightness.setBrightnessAsync(originalBrightness.current).catch(() => {});
        originalBrightness.current = null;
      }
    };
  }, [maxBrightness]);
};
