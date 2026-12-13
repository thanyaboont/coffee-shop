import type { Coffee } from './coffee.ts'

/** คืนเฉพาะเมนูที่พร้อมขาย */
export function listAvailable(menu: Coffee[]): Coffee[] {
  return menu.filter((coffee) => coffee.available)
}

/** ค้นหาเมนูจาก id คืน undefined เมื่อไม่พบ */
export function findCoffee(menu: Coffee[], id: number): Coffee | undefined {
  return menu.find((coffee) => coffee.id === id)
}

/**
 * รวมราคาตามรายการ id ที่สั่ง (id ซ้ำได้ เช่น [1, 2, 2] คือ 3 แก้ว)
 * ถ้าไม่พบ id หรือเมนูนั้นไม่พร้อมขาย จะ throw Error พร้อมสาเหตุ
 */
export function orderTotal(menu: Coffee[], ids: number[]): number {
  let total = 0
  for (const id of ids) {
    const coffee = findCoffee(menu, id)
    if (coffee === undefined) {
      throw new Error(`ไม่มีเมนู id ${id}`)
    }
    if (!coffee.available) {
      throw new Error(`${coffee.name} หมดชั่วคราว`)
    }
    total += coffee.price
  }
  return total
}

/** เพิ่มเมนูด้วย push ถ้า id ซ้ำจะ throw Error */
export function addCoffee(menu: Coffee[], coffee: Coffee): void {
  if (findCoffee(menu, coffee.id) !== undefined) {
    throw new Error(`id ${coffee.id} ซ้ำ`)
  }
  menu.push(coffee)
}

/** ลบเมนูด้วย findIndex และ splice คืน true เมื่อสำเร็จ false เมื่อไม่พบ */
export function removeCoffee(menu: Coffee[], id: number): boolean {
  const index = menu.findIndex((coffee) => coffee.id === id)
  if (index === -1) {
    return false
  }
  menu.splice(index, 1)
  return true
}

/** ราคาเฉลี่ยของเมนูทั้งหมด คืน 0 เมื่อตัวแปรชุดว่าง */
export function averagePrice(menu: Coffee[]): number {
  if (menu.length === 0) {
    return 0
  }
  const sum = menu.reduce((acc, coffee) => acc + coffee.price, 0)
  return sum / menu.length
}
