export function randomInRange(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function randomIntInRange(min: number, max: number): number {
  return Math.floor(randomInRange(min, max + 1));
}

export function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function randomChance(probability: number): boolean {
  return Math.random() < probability;
}
