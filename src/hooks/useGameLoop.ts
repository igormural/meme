import { useEffect, useRef } from 'react';
import { useGameState } from './useGameState';

const SPEED_INTERVALS: Record<number, number> = {
  0: 0,     // paused
  1: 1000,  // 1 tick per second
  2: 500,   // 2 ticks per second
  5: 200,   // 5 ticks per second
};

export function useGameLoop() {
  const gameSpeed = useGameState((s) => s.gameSpeed);
  const phase = useGameState((s) => s.phase);
  const gameOver = useGameState((s) => s.gameOver);
  const won = useGameState((s) => s.won);
  const tickDay = useGameState((s) => s.tickDay);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (
      phase !== 'playing' ||
      gameOver ||
      won ||
      gameSpeed === 0
    ) {
      return;
    }

    const interval = SPEED_INTERVALS[gameSpeed] || 1000;
    intervalRef.current = window.setInterval(tickDay, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [gameSpeed, phase, gameOver, won, tickDay]);
}
