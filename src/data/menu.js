export const menu = [
  { name: 'Osh', price: 32000, emoji: '🍛' },
  { name: 'Lavash', price: 32000, emoji: '🌯' },
  { name: 'Lavash set', price: 45000, emoji: '🌯' },
  { name: 'Burger', price: 28000, emoji: '🍔' },
  { name: 'Fri', price: 18000, emoji: '🍟' },
  { name: 'Coca-Cola 0.5L', price: 8000, emoji: '🥤' },
  { name: 'Cola', price: 8000, emoji: '🥤' },
  { name: 'Choy', price: 5000, emoji: '🍵' },
  { name: 'Limon choy', price: 7000, emoji: '🍋' },
  { name: 'Shashlik', price: 25000, emoji: '🍢' },
  { name: 'Somsa', price: 8000, emoji: '🫓' },
  { name: "Lag'mon", price: 28000, emoji: '🍜' },
  { name: 'Manti', price: 24000, emoji: '🥟' },
  { name: 'Donar', price: 30000, emoji: '🥙' },
  { name: 'Hot-dog', price: 20000, emoji: '🌭' },
  { name: 'Sharbat', price: 12000, emoji: '🧃' },
]

export const menuByName = Object.fromEntries(
  menu.map((item) => [item.name.toLowerCase(), item]),
)
