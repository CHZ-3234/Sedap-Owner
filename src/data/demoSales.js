import { menu } from '@/data/menu'

const firstNames = [
  'Aziz',
  'Bobur',
  'Dilnoza',
  'Jasur',
  'Kamola',
  'Sardor',
  'Nilufar',
  'Jahongir',
  'Malika',
  'Sirojiddin',
  'Mohira',
  'Jamshid',
  'Zilola',
  'Ulugbek',
  'Shahnoza',
  'Rustam',
  'Feruza',
  'Bekzod',
  'Madina',
  'Otabek',
]

const lastNames = [
  'Mahmudov',
  'Xolmatova',
  'Qodirov',
  'Saidova',
  'Tursunov',
  'Karimova',
  'Bekmurodov',
  'Aliyeva',
  'Rahimov',
  'Tosheva',
  'Yusupov',
  'Mirzayeva',
  'Nazarov',
  'Ergasheva',
  'Sultonov',
  'Abdullayeva',
  "Jo'rayev",
  'Rasulova',
  'Xudoyberdiyev',
  'Ismoilova',
]

const DEMO_DAYS = 59
const BRANCH_POOL = [1, 1, 1, 2, 2]

// Deterministik pseudo-random generator — har safar bir xil demo tarix.
let seed = 20261208
function random() {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const pick = (list) => list[Math.floor(random() * list.length)]
const randInt = (min, max) => min + Math.floor(random() * (max - min + 1))

function buildCustomerName() {
  return `${pick(firstNames)} ${pick(lastNames)}`
}

function buildItems() {
  const count = randInt(1, 2)
  const chosen = new Set()

  while (chosen.size < count) {
    chosen.add(pick(menu))
  }

  return [...chosen].map((dish) => ({
    name: dish.name,
    qty: randInt(1, 2),
    price: dish.price,
  }))
}

/**
 * Serverda faqat bugungi buyurtmalar bor — hafta va oy grafiklari
 * mazmunli bo'lishi uchun o'tgan 59 kun uchun demo sotuvlar yaratiladi.
 * Bugungi sana bu ro'yxatga kirmaydi, u API'dan olinadi.
 */
export function createDemoSales(now = new Date()) {
  seed = 20261208
  const orders = []

  for (let offset = 1; offset <= DEMO_DAYS; offset += 1) {
    const day = new Date(now)
    day.setHours(0, 0, 0, 0)
    day.setDate(day.getDate() - offset)

    const weekday = day.getDay()
    const isWeekend = weekday === 0 || weekday === 6
    const orderCount = isWeekend ? randInt(6, 10) : randInt(4, 7)

    for (let index = 0; index < orderCount; index += 1) {
      const orderedAt = new Date(day)
      orderedAt.setHours(randInt(8, 21), randInt(0, 59), randInt(0, 59), 0)

      const items = buildItems()
      const totalAmount = items.reduce(
        (sum, item) => sum + item.qty * item.price,
        0,
      )

      const cancelled = random() < 0.035

      orders.push({
        id: `demo-${offset}-${index}`,
        orderNumber: `D-${String(offset).padStart(2, '0')}${String(
          index + 1,
        ).padStart(2, '0')}`,
        customerName: buildCustomerName(),
        branchId: pick(BRANCH_POOL),
        items,
        totalAmount,
        status: cancelled ? 'cancelled' : 'completed',
        orderedAt: orderedAt.toISOString(),
        readyAt: new Date(orderedAt.getTime() + randInt(6, 24) * 60000).toISOString(),
        rating: cancelled ? null : randInt(6, 10),
        note: '',
        demo: true,
      })
    }
  }

  return orders
}
