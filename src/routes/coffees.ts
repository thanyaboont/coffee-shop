import { Hono } from 'hono'
import {
  CoffeeService,
  type Coffee,
  type CoffeeRepository,
  type CoffeeType,
  type NewCoffee,
} from '../services/CoffeeService.ts'

// เมนูเริ่มต้นของร้าน (ใช้ตอนเปิดเซิร์ฟเวอร์)
export const initialMenu: Coffee[] = [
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

const coffeeTypes: CoffeeType[] = ['hot', 'iced', 'frappe']

// Route ทำหน้าที่แค่รับ request ตรวจข้อมูล แล้วเรียก CoffeeService
// ไม่เก็บข้อมูลและไม่คิด Business Logic เอง
export function createCoffeeRoutes(service: CoffeeRepository) {
  return new Hono()
    // อ่านกาแฟทั้งหมด
    .get('/', async (c) => {
      return c.json(await service.findAll())
    })

    // อ่านกาแฟตาม id (path parameter เป็น string เสมอ ต้องแปลงเป็นตัวเลขก่อน)
    .get('/:id', async (c) => {
      const id = Number(c.req.param('id'))
      const coffee = await service.findById(id)
      if (!coffee) return c.json({ error: 'ไม่พบเมนูกาแฟ' }, 404)
      return c.json(coffee)
    })

    // เพิ่มกาแฟใหม่ ตอบ 201 Created
    .post('/', async (c) => {
      const body = await c.req.json<Partial<Coffee>>()
      if (
        !body.name ||
        typeof body.price !== 'number' ||
        !body.type ||
        !coffeeTypes.includes(body.type)
      ) {
        return c.json(
          { error: 'กรุณาส่ง name, price (ตัวเลข) และ type (hot, iced, frappe)' },
          400,
        )
      }
      const newCoffee: NewCoffee = {
        name: body.name,
        price: body.price,
        type: body.type,
        description: body.description ?? '',
        available: body.available ?? true,
      }
      return c.json(await service.create(newCoffee), 201)
    })

    // แก้ไขเฉพาะฟิลด์ที่ส่งมา ฟิลด์ที่ไม่ได้ส่งจะคงค่าเดิม
    .patch('/:id', async (c) => {
      const id = Number(c.req.param('id'))
      const body = await c.req.json<Partial<Coffee>>()
      if (body.type !== undefined && !coffeeTypes.includes(body.type)) {
        return c.json({ error: 'type ต้องเป็น hot, iced หรือ frappe' }, 400)
      }
      if (body.price !== undefined && typeof body.price !== 'number') {
        return c.json({ error: 'price ต้องเป็นตัวเลข' }, 400)
      }
      const data: Partial<NewCoffee> = {
        name: body.name,
        price: body.price,
        type: body.type,
        description: body.description,
        available: body.available,
      }
      const coffee = await service.update(id, data)
      if (!coffee) return c.json({ error: 'ไม่พบเมนูกาแฟ' }, 404)
      return c.json(coffee)
    })

    // ลบกาแฟ ตอบ 204 No Content (ไม่มี body)
    .delete('/:id', async (c) => {
      const id = Number(c.req.param('id'))
      const removed = await service.remove(id)
      if (!removed) return c.json({ error: 'ไม่พบเมนูกาแฟ' }, 404)
      return c.body(null, 204)
    })
}

// อินสแตนซ์ที่เซิร์ฟเวอร์ใช้จริง
export const coffeeRoutes = createCoffeeRoutes(new CoffeeService(initialMenu))
