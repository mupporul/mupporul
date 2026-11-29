import confetti from 'canvas-confetti';

export function fireCelebration(intensity: 'small' | 'medium' | 'grand' = 'medium'): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  try {
    if (intensity === 'small') {
      confetti({ particleCount: 35, spread: 50, origin: { y: 0.65 } });
    } else if (intensity === 'grand') {
      confetti({ particleCount: 110, spread: 90, origin: { y: 0.52 } });
    } else {
      confetti({ particleCount: 70, spread: 68, origin: { y: 0.6 } });
    }
  } catch {
    // Ignore canvas confetti failures in headless environments
  }
}
