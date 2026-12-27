export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  description: string
  available: boolean
}

// ข้อมูลที่ใช้สร้างเมนูใหม่ ยังไม่มี id (ให้ Service เป็นคนกำหนด)
export type NewCoffee = Omit<Coffee, 'id'>

// สัญญาของ Repository: Route เรียกผ่าน interface นี้เท่านั้น
// อนาคตเปลี่ยนจากหน่วยความจำไปเป็นฐานข้อมูลได้โดยไม่ต้องแก้ Route
export interface CoffeeRepository {
  findAll(): Promise<Coffee[]>
  findById(id: number): Promise<Coffee | undefined>
  create(data: NewCoffee): Promise<Coffee>
  update(id: number, data: Partial<NewCoffee>): Promise<Coffee | undefined>
  remove(id: number): Promise<boolean>
}

// Service: รวม Business Logic ทั้งหมดของเมนูกาแฟ
// ตอนนี้เก็บข้อมูลในหน่วยความจำ (array) ข้อมูลจะหายเมื่อปิด server
export class CoffeeService implements CoffeeRepository {
  private coffees: Coffee[] = []
  private nextId = 1

  constructor(initialCoffees: NewCoffee[] = []) {
    for (const data of initialCoffees) {
      this.coffees.push({ ...data, id: this.nextId++ })
    }
  }

  async findAll(): Promise<Coffee[]> {
    return this.coffees
  }

  async findById(id: number): Promise<Coffee | undefined> {
    return this.coffees.find((coffee) => coffee.id === id)
  }

  async create(data: NewCoffee): Promise<Coffee> {
    const coffee: Coffee = { ...data, id: this.nextId++ }
    this.coffees.push(coffee)
    return coffee
  }

  // แก้เฉพาะฟิลด์ที่ส่งมา ฟิลด์ที่ไม่ได้ส่ง (undefined) จะคงค่าเดิม
  // ใช้ !== undefined เพื่อให้ส่ง available: false ได้
  async update(
    id: number,
    data: Partial<NewCoffee>,
  ): Promise<Coffee | undefined> {
    const coffee = this.coffees.find((item) => item.id === id)
    if (!coffee) return undefined
    if (data.name !== undefined) coffee.name = data.name
    if (data.price !== undefined) coffee.price = data.price
    if (data.type !== undefined) coffee.type = data.type
    if (data.description !== undefined) coffee.description = data.description
    if (data.available !== undefined) coffee.available = data.available
    return coffee
  }

  // ลบเมนูตาม id คืน true ถ้าลบสำเร็จ และ false ถ้าไม่พบ id
  async remove(id: number): Promise<boolean> {
    const index = this.coffees.findIndex((item) => item.id === id)
    if (index === -1) return false
    this.coffees.splice(index, 1)
    return true
  }
}
