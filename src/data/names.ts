const FIRST_NAMES = [
  'Olena', 'Dmytro', 'Natalia', 'Andriy', 'Iryna',
  'Serhiy', 'Oksana', 'Viktor', 'Tetiana', 'Mykola',
  'Anna', 'Bohdan', 'Maria', 'Ivan', 'Yulia',
  'Petro', 'Svitlana', 'Taras', 'Kateryna', 'Oleksandr',
  'Sofia', 'Roman', 'Daryna', 'Maxym', 'Veronika',
  'Artem', 'Alina', 'Denys', 'Polina', 'Vladyslav',
];

export function getRandomName(): string {
  return FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
}
