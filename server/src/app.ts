import { Hono } from 'hono'

export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  description: string
  available: boolean
}

// เก็บข้อมูลในหน่วยความจำ ข้อมูลจะหายเมื่อปิด server (บทที่ 6 จะเปลี่ยนไปใช้ฐานข้อมูล)
const coffees: Coffee[] = [
  {
    id: 1,
    name: 'Espresso',
    price: 50,
    type: 'hot',
    description: 'กาแฟเข้มข้นช็อตเดียว',
    available: true,
  },
  {
    id: 2,
    name: 'Latte',
    price: 65,
    type: 'iced',
    description: 'เอสเปรสโซผสมนมสด',
    available: true,
  },
  {
    id: 3,
    name: 'Mocha Frappe',
    price: 70,
    type: 'frappe',
    description: 'ช็อกโกแลตปั่น topped ด้วยวิปครีม',
    available: false,
  },
]
let nextId = 4

// ทุก endpoint อยู่ใต้ /api
export const app = new Hono()
  .get('/api/hello', (c) => c.json({ message: 'Hello Hono server' }))

  // อ่านกาแฟทั้งหมด
  .get('/api/coffees', (c) => c.json(coffees))

  // อ่านกาแฟตาม id (path parameter เป็น string เสมอ ต้องแปลงเป็นตัวเลขก่อน)
  .get('/api/coffees/:id', (c) => {
    const id = Number(c.req.param('id'))
    const coffee = coffees.find((item) => item.id === id)
    if (!coffee) return c.json({ error: 'ไม่พบเมนูกาแฟ' }, 404)
    return c.json(coffee)
  })

  // เพิ่มกาแฟใหม่ ตอบ 201 Created
  .post('/api/coffees', async (c) => {
    const body = await c.req.json<Partial<Coffee>>()
    if (!body.name || typeof body.price !== 'number' || !body.type) {
      return c.json({ error: 'กรุณาส่ง name, price (ตัวเลข) และ type' }, 400)
    }
    const coffee: Coffee = {
      id: nextId++,
      name: body.name,
      price: body.price,
      type: body.type,
      description: body.description ?? '',
      available: body.available ?? true,
    }
    coffees.push(coffee)
    return c.json(coffee, 201)
  })

  // แก้ไขเฉพาะฟิลด์ที่ส่งมา ฟิลด์ที่ไม่ได้ส่งจะคงค่าเดิม
  .patch('/api/coffees/:id', async (c) => {
    const id = Number(c.req.param('id'))
    const coffee = coffees.find((item) => item.id === id)
    if (!coffee) return c.json({ error: 'ไม่พบเมนูกาแฟ' }, 404)

    const body = await c.req.json<Partial<Coffee>>()
    if (body.name !== undefined) coffee.name = body.name
    if (body.price !== undefined) coffee.price = body.price
    if (body.type !== undefined) coffee.type = body.type
    if (body.description !== undefined) coffee.description = body.description
    if (body.available !== undefined) coffee.available = body.available
    return c.json(coffee)
  })

  // ลบกาแฟ ตอบ 204 No Content (ไม่มี body)
  .delete('/api/coffees/:id', (c) => {
    const id = Number(c.req.param('id'))
    const index = coffees.findIndex((item) => item.id === id)
    if (index === -1) return c.json({ error: 'ไม่พบเมนูกาแฟ' }, 404)
    coffees.splice(index, 1)
    return c.body(null, 204)
  })

// ใช้กับ Hono RPC และการทดสอบ
export type AppType = typeof app
