import type { GameState, ActiveEvent, LogEntry } from './GameState';
import { EVENT_TEMPLATES } from '../data/events';
import { randomChance, randomIntInRange } from '../utils/random';
import { makeSick } from './StaffEngine';

export function processEvents(state: GameState): {
  state: GameState;
  newLogs: LogEntry[];
} {
  const logs: LogEntry[] = [];
  let updatedState = { ...state };

  // Decrement existing events
  const activeEvents: ActiveEvent[] = [];
  for (const event of updatedState.activeEvents) {
    if (event.daysRemaining === -1) {
      activeEvents.push(event); // permanent
    } else if (event.daysRemaining > 1) {
      activeEvents.push({ ...event, daysRemaining: event.daysRemaining - 1 });
    } else {
      logs.push({
        day: state.day,
        message: `Event ended: ${event.name}`,
        type: 'info',
      });
    }
  }
  updatedState.activeEvents = activeEvents;

  // Try to generate new events
  for (const template of EVENT_TEMPLATES) {
    // Skip if event of same type already active
    if (activeEvents.some((e) => e.eventTemplateId === template.id)) continue;

    // Skip niche-restricted events
    if (template.nicheRestriction && template.nicheRestriction !== state.niche) continue;

    // Must have outlets
    if (state.outlets.length === 0) continue;

    if (randomChance(template.probability)) {
      const newEvent: ActiveEvent = {
        id: crypto.randomUUID(),
        eventTemplateId: template.id,
        name: template.name,
        description: template.description,
        effects: template.effects.map((e) => ({ ...e })),
        daysRemaining: template.duration,
      };

      // Apply immediate effects
      for (const effect of newEvent.effects) {
        if (effect.type === 'fine') {
          updatedState.balance -= effect.value;
          logs.push({
            day: state.day,
            message: `Fine: -$${effect.value}`,
            type: 'danger',
          });
        }

        if (effect.type === 'competition_change') {
          updatedState.outlets = updatedState.outlets.map((o) => ({
            ...o,
            location: {
              ...o.location,
              competitionLevel: Math.max(
                0,
                Math.min(100, o.location.competitionLevel + effect.value)
              ),
            },
          }));
        }

        if (effect.type === 'sick_worker') {
          // Pick a random outlet that has staff
          const outletsWithStaff = updatedState.outlets.filter(
            (o) => o.staff.filter((s) => !s.isSick).length > 0
          );
          if (outletsWithStaff.length > 0) {
            const targetOutlet =
              outletsWithStaff[
                Math.floor(Math.random() * outletsWithStaff.length)
              ];
            const sickDays = randomIntInRange(2, 5);
            const result = makeSick(targetOutlet.staff, sickDays);
            if (result.sickName) {
              updatedState.outlets = updatedState.outlets.map((o) =>
                o.id === targetOutlet.id ? { ...o, staff: result.staff } : o
              );
              logs.push({
                day: state.day,
                message: `${result.sickName} got sick for ${sickDays} days at ${targetOutlet.location.name}`,
                type: 'warning',
              });
            }
          } else {
            continue; // skip event if no eligible staff
          }
        }
      }

      updatedState.activeEvents = [...updatedState.activeEvents, newEvent];
      logs.push({
        day: state.day,
        message: `${template.positive ? '🎉' : '⚠️'} ${template.name}: ${template.description}`,
        type: template.positive ? 'success' : 'danger',
      });

      break; // max 1 new event per day
    }
  }

  return { state: updatedState, newLogs: logs };
}
