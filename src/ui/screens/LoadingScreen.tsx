import { useEffect, useState } from 'react';
import { ArcadeLogo } from '../components/ArcadeLogo';
import { STAGE_LIST, TITLE_BACKDROP_PATH } from '../../data/stages/stages';

interface LoadingScreenProps {
  onReady: () => void;
}

export function LoadingScreen({ onReady }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const urls = [TITLE_BACKDROP_PATH, ...STAGE_LIST.map((s) => s.imagePath)];
    let loaded = 0;
    let cancelled = false;

    const finishOne = () => {
      if (cancelled) return;
      loaded++;
      setProgress(Math.min(100, Math.round((loaded / urls.length) * 100)));
      if (loaded >= urls.length) {
        window.setTimeout(() => {
          if (!cancelled) onReady();
        }, 260);
      }
    };

    urls.forEach((url) => {
      const img = new Image();
      img.onload = finishOne;
      img.onerror = finishOne;
      img.src = url;
    });

    // Safety timeout so loading never stalls
    const fallback = window.setTimeout(() => {
      if (!cancelled) onReady();
    }, 2200);

    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
    };
  }, [onReady]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#0d0b10] px-6">
      <ArcadeLogo className="w-full max-w-[460px] animate-subtle-float" />
      <div className="mt-8 w-full max-w-sm">
        <div className="h-2.5 w-full overflow-hidden border border-stone-700 bg-stone-900">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-orange-500 transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-stone-400 font-mono-nums">
          <span>Loading arenas</span>
          <span>{progress}%</span>
        </div>
      </div>
    </div>
  );
}
