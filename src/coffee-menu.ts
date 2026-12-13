import type { Coffee, CoffeeType } from './coffee.ts'

/**
 * คลาสจัดการเมนู เก็บข้อมูลไว้ใน private field #items
 * constructor รับสำเนาของตัวแปรชุด เพื่อไม่ให้แก้ไขข้อมูลต้นฉบับ
 */
export class CoffeeMenu {
  #items: Coffee[]

  constructor(items: Coffee[]) {
    this.#items = [...items]
  }

  get count(): number {
    return this.#items.length
  }

  listAvailable(): Coffee[] {
    return this.#items.filter((coffee) => coffee.available)
  }

  listByType(type: CoffeeType): Coffee[] {
    return this.#items.filter((coffee) => coffee.type === type)
  }

  findById(id: number): Coffee | undefined {
    return this.#items.find((coffee) => coffee.id === id)
  }

  add(coffee: Coffee): void {
    if (this.findById(coffee.id) !== undefined) {
      throw new Error(`id ${coffee.id} ซ้ำ`)
    }
    this.#items.push(coffee)
  }

  remove(id: number): boolean {
    const index = this.#items.findIndex((coffee) => coffee.id === id)
    if (index === -1) {
      return false
    }
    this.#items.splice(index, 1)
    return true
  }

  orderTotal(ids: number[]): number {
    let total = 0
    for (const id of ids) {
      const coffee = this.findById(id)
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

  averagePrice(): number {
    if (this.#items.length === 0) {
      return 0
    }
    const sum = this.#items.reduce((acc, coffee) => acc + coffee.price, 0)
    return sum / this.#items.length
  }
}
