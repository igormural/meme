import type { GameState } from './GameState';
import { simulateDay } from './EconomyEngine';
import { processEvents } from './EventEngine';

export function tick(state: GameState): GameState {
  if (state.gameOver || state.won || state.phase !== 'playing') {
    return state;
  }

  // Process events first
  const { state: stateAfterEvents, newLogs } = processEvents(state);

  // Simulate the day
  const { newState } = simulateDay({
    ...stateAfterEvents,
    log: [...stateAfterEvents.log, ...newLogs],
  });

  return newState;
}
