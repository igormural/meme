import { useGameState } from '../hooks/useGameState';

export function EventNotification() {
  const activeEvents = useGameState((s) => s.activeEvents);

  if (activeEvents.length === 0) return null;

  return (
    <div className="space-y-2">
      {activeEvents.map((event) => {
        const isPositive = event.effects.some(
          (e) =>
            (e.type === 'traffic_multiplier' && e.value > 1) ||
            e.type === 'purchase_discount' ||
            (e.type === 'competition_change' && e.value < 0)
        );

        return (
          <div
            key={event.id}
            className={`rounded-lg px-3 py-2 text-sm border ${
              isPositive
                ? 'bg-green-950/30 border-green-800/50 text-green-300'
                : 'bg-red-950/30 border-red-800/50 text-red-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-medium">
                {isPositive ? '🎉' : '⚠️'} {event.name}
              </span>
              {event.daysRemaining > 0 && (
                <span className="text-xs opacity-60">
                  {event.daysRemaining}d left
                </span>
              )}
              {event.daysRemaining === -1 && (
                <span className="text-xs opacity-60">Permanent</span>
              )}
            </div>
            <p className="text-xs opacity-70 mt-0.5">{event.description}</p>
          </div>
        );
      })}
    </div>
  );
}
