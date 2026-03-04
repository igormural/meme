import type { Staff, Outlet } from './GameState';
import { getRandomName } from '../data/names';
import { randomInRange, randomIntInRange, randomChance } from '../utils/random';

export function generateCandidate(): Staff {
  const skill = randomIntInRange(1, 5);
  const baseSalary = 600 + skill * 200;
  const salary = Math.round(baseSalary + randomInRange(-50, 50));

  return {
    id: crypto.randomUUID(),
    name: getRandomName(),
    skill,
    salary,
    morale: randomIntInRange(60, 80),
    reliability: Math.round((0.7 + skill * 0.06) * 100) / 100,
    daysEmployed: 0,
    isSick: false,
    sickDaysLeft: 0,
  };
}

export function generateCandidates(count: number = 3): Staff[] {
  return Array.from({ length: count }, generateCandidate);
}

export function updateStaffDaily(
  staff: Staff[],
  outlet: Outlet,
  customerCount: number,
  maxCapacity: number
): { staff: Staff[]; quit: Staff[]; logs: string[] } {
  const quit: Staff[] = [];
  const logs: string[] = [];

  const updated = staff.map((s) => {
    const worker = { ...s };
    worker.daysEmployed += 1;

    // Handle sick days
    if (worker.isSick) {
      worker.sickDaysLeft -= 1;
      if (worker.sickDaysLeft <= 0) {
        worker.isSick = false;
        worker.sickDaysLeft = 0;
        logs.push(`${worker.name} recovered and is back to work.`);
      }
      return worker;
    }

    // Morale changes
    const loadRatio = maxCapacity > 0 ? customerCount / maxCapacity : 0;
    if (loadRatio > 0.8) {
      worker.morale = Math.max(0, worker.morale - randomInRange(0.5, 1.5));
    } else {
      worker.morale = Math.min(100, worker.morale + randomInRange(0.1, 0.5));
    }

    // Time-based morale recovery
    worker.morale = Math.min(100, worker.morale + 0.1);

    // Quit check
    if (worker.morale < 30 && randomChance(0.1)) {
      quit.push(worker);
      logs.push(`${worker.name} quit due to low morale!`);
    }

    return worker;
  });

  const remaining = updated.filter(
    (w) => !quit.some((q) => q.id === w.id)
  );

  // Check reliability (random absence)
  for (const worker of remaining) {
    if (
      !worker.isSick &&
      randomChance(1 - worker.reliability) &&
      randomChance(0.3)
    ) {
      logs.push(`${worker.name} didn't show up today.`);
    }
  }

  void outlet; // used for context in future extensions

  return { staff: remaining, quit, logs };
}

export function makeSick(
  staff: Staff[],
  days: number
): { staff: Staff[]; sickName: string | null } {
  const healthy = staff.filter((s) => !s.isSick);
  if (healthy.length === 0) return { staff, sickName: null };

  const target = healthy[Math.floor(Math.random() * healthy.length)];
  const updated = staff.map((s) =>
    s.id === target.id
      ? { ...s, isSick: true, sickDaysLeft: days }
      : s
  );
  return { staff: updated, sickName: target.name };
}
