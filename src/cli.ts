import type { Coffee } from './coffee.ts'
import { initialMenu } from './coffee.ts'
import {
  addCoffee,
  averagePrice,
  findCoffee,
  listAvailable,
  orderTotal,
  removeCoffee,
} from './menu-functions.ts'
import { CoffeeMenu } from './coffee-menu.ts'

/** จัดรูปแบบเมนูหนึ่งบรรทัดให้คอลัมน์ตรงกัน */
function formatCoffee(coffee: Coffee): string {
  const status = coffee.available ? '' : ' (หมด)'
  return `  ${coffee.id}. ${coffee.name.padEnd(12)}${coffee.type.padEnd(6)} ${coffee.price} บาท${status}`
}

/** พิมพ์ผลของออร์เดอร์ หรือข้อความผิดพลาดถ้าสั่งไม่ได้ */
function printOrder(ids: number[], calculate: (ids: number[]) => number): void {
  const label = `ออร์เดอร์ [${ids.join(', ')}]`
  try {
    console.log(`${label}: ${calculate(ids)} บาท`)
  } catch (error) {
    console.log(`${label}: ไม่สำเร็จ - ${(error as Error).message}`)
  }
}

// ---------------------------------------------------------------------------
// ส่วนที่ 1: ใช้ฟังก์ชันจาก menu-functions.ts กับสำเนาของ initialMenu
// ---------------------------------------------------------------------------
console.log('===== ส่วนที่ 1: ฟังก์ชัน =====')

const menuCopy: Coffee[] = initialMenu.map((coffee) => ({ ...coffee }))
const matcha: Coffee = { id: 6, name: 'Matcha', price: 75, type: 'frappe', available: true }

console.log('เมนูที่พร้อมขาย:')
for (const coffee of listAvailable(menuCopy)) {
  console.log(formatCoffee(coffee))
}

const found2 = findCoffee(menuCopy, 2)
console.log(`ค้นหา id 2: ${found2 === undefined ? 'ไม่พบ' : found2.name}`)
const found9 = findCoffee(menuCopy, 9)
console.log(`ค้นหา id 9: ${found9 === undefined ? 'ไม่พบ' : found9.name}`)

printOrder([1, 2, 2], (ids) => orderTotal(menuCopy, ids))
printOrder([3], (ids) => orderTotal(menuCopy, ids))
printOrder([9], (ids) => orderTotal(menuCopy, ids))

addCoffee(menuCopy, matcha)
console.log('เพิ่ม Matcha: สำเร็จ')
try {
  addCoffee(menuCopy, matcha)
  console.log('เพิ่ม Matcha ซ้ำ: สำเร็จ (ไม่ควรเกิด)')
} catch (error) {
  console.log(`เพิ่ม Matcha ซ้ำ: ไม่สำเร็จ - ${(error as Error).message}`)
}

const firstRemove = removeCoffee(menuCopy, 1)
const secondRemove = removeCoffee(menuCopy, 1)
console.log(`ลบ id 1: ${firstRemove} | ลบ id 1 ซ้ำ: ${secondRemove}`)

console.log('เมนูทั้งหมดหลังเพิ่ม/ลบ:')
for (const coffee of menuCopy) {
  console.log(formatCoffee(coffee))
}

console.log(`ราคาเฉลี่ย: ${averagePrice(menuCopy).toFixed(2)} บาท`)

// ---------------------------------------------------------------------------
// ส่วนที่ 2: ใช้คลาส CoffeeMenu
// ---------------------------------------------------------------------------
console.log('===== ส่วนที่ 2: คลาส CoffeeMenu =====')

const coffeeMenu = new CoffeeMenu(initialMenu)

console.log('เมนูที่พร้อมขาย:')
for (const coffee of coffeeMenu.listAvailable()) {
  console.log(formatCoffee(coffee))
}

console.log('เมนูแบบเย็น:')
for (const coffee of coffeeMenu.listByType('iced')) {
  console.log(formatCoffee(coffee))
}

const found4 = coffeeMenu.findById(4)
console.log(`ค้นหา id 4: ${found4 === undefined ? 'ไม่พบ' : found4.name}`)
const missing9 = coffeeMenu.findById(9)
console.log(`ค้นหา id 9: ${missing9 === undefined ? 'ไม่พบ' : missing9.name}`)

printOrder([2, 4, 4], (ids) => coffeeMenu.orderTotal(ids))
printOrder([3, 9], (ids) => coffeeMenu.orderTotal(ids))

coffeeMenu.add(matcha)
console.log(`เพิ่ม Matcha: สำเร็จ มี ${coffeeMenu.count} เมนู`)
try {
  coffeeMenu.add(matcha)
  console.log('เพิ่ม Matcha ซ้ำ: สำเร็จ (ไม่ควรเกิด)')
} catch (error) {
  console.log(`เพิ่ม Matcha ซ้ำ: ไม่สำเร็จ - ${(error as Error).message}`)
}

const firstClassRemove = coffeeMenu.remove(3)
const secondClassRemove = coffeeMenu.remove(3)
console.log(
  `ลบ id 3: ${firstClassRemove} | ลบ id 3 ซ้ำ: ${secondClassRemove} | เหลือ ${coffeeMenu.count} เมนู`,
)

console.log(`ราคาเฉลี่ย: ${coffeeMenu.averagePrice().toFixed(2)} บาท`)
console.log(`initialMenu ยังมี ${initialMenu.length} เมนู (ไม่ถูกแก้ไข)`)
