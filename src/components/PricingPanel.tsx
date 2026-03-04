import { useGameState } from '../hooks/useGameState';

export function PricingPanel() {
  const selectedOutletId = useGameState((s) => s.selectedOutletId);
  const outlets = useGameState((s) => s.outlets);
  const nicheConfig = useGameState((s) => s.nicheConfig);
  const setPrice = useGameState((s) => s.setPrice);

  const outlet = outlets.find((o) => o.id === selectedOutletId);
  if (!outlet || !nicheConfig) return null;

  const actualPrice = (nicheConfig.fairPrice * outlet.priceMultiplier).toFixed(2);
  const diff = outlet.priceMultiplier - 1;

  let label = 'Normal';
  let labelColor = 'text-green-400';
  if (diff < -0.15) {
    label = 'Cheap';
    labelColor = 'text-blue-400';
  } else if (diff > 0.3) {
    label = 'Robbery!';
    labelColor = 'text-red-400';
  } else if (diff > 0.15) {
    label = 'Expensive';
    labelColor = 'text-orange-400';
  } else if (diff > 0.05) {
    label = 'Slightly High';
    labelColor = 'text-yellow-400';
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
      <h3 className="text-white font-semibold mb-3">
        Pricing — {outlet.location.name}
      </h3>

      <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
        <div className="text-gray-500">
          Fair price{' '}
          <span className="text-gray-300">${nicheConfig.fairPrice}</span>
        </div>
        <div className="text-gray-500">
          Your price{' '}
          <span className="text-white font-medium">${actualPrice}</span>
        </div>
      </div>

      <div className="mb-1">
        <div className="flex justify-between items-center mb-2">
          <label className="text-gray-400 text-sm">Price multiplier</label>
          <span className={`text-sm font-medium ${labelColor}`}>{label}</span>
        </div>
        <input
          type="range"
          min={0.5}
          max={2.0}
          step={0.05}
          value={outlet.priceMultiplier}
          onChange={(e) => setPrice(outlet.id, Number(e.target.value))}
          className="w-full accent-blue-500"
        />
        <div className="flex justify-between text-xs text-gray-600 mt-1">
          <span>x0.50 (cheap)</span>
          <span>x1.00</span>
          <span>x2.00 (expensive)</span>
        </div>
      </div>

      <p className="text-gray-600 text-xs mt-3">
        Higher prices = more revenue per customer but fewer customers. Lower
        prices = more customers but less revenue each.
      </p>
    </div>
  );
}
