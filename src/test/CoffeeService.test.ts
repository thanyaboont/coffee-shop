import { describe, it, expect } from 'vitest'
import { CoffeeService, type NewCoffee } from '../services/CoffeeService.ts'
import { createCoffeeRoutes } from '../routes/coffees.ts'
import { app } from '../app.ts'

const menu: NewCoffee[] = [
  { name: 'Espresso', price: 50, type: 'hot', description: 'กาแฟเข้มข้น', available: true },
  { name: 'Latte', price: 65, type: 'iced', description: 'เอสเปรสโซผสมนมสด', available: true },
  { name: 'Mocha Frappe', price: 70, type: 'frappe', description: 'ช็อกโกแลตปั่น', available: false },
]

function freshService() {
  return new CoffeeService(menu)
}

function freshRoutes() {
  return createCoffeeRoutes(freshService())
}

function sendJson(app: ReturnType<typeof freshRoutes>, method: string, path: string, body: unknown) {
  return app.request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('CoffeeService', () => {
  it('findAll คืนเมนูทั้งหมดพร้อม id ที่สร้างอัตโนมัติ', async () => {
    const service = freshService()
    const coffees = await service.findAll()
    expect(coffees).toHaveLength(3)
    expect(coffees[0]).toMatchObject({ id: 1, name: 'Espresso' })
    expect(coffees[2]).toMatchObject({ id: 3, name: 'Mocha Frappe', available: false })
  })

  it('findById คืนเมนูตาม id และคืน undefined เมื่อไม่พบ', async () => {
    const service = freshService()
    expect(await service.findById(2)).toMatchObject({ name: 'Latte', price: 65 })
    expect(await service.findById(999)).toBeUndefined()
  })

  it('create เพิ่มเมนูใหม่และรัน id ต่อไปเรื่อย ๆ', async () => {
    const service = freshService()
    const created = await service.create({
      name: 'Matcha Latte',
      price: 75,
      type: 'frappe',
      description: 'ชาเขียวผสมนม',
      available: true,
    })
    expect(created).toMatchObject({ id: 4, name: 'Matcha Latte', price: 75 })
    expect(await service.findAll()).toHaveLength(4)
    const next = await service.create({
      name: 'Americano',
      price: 55,
      type: 'iced',
      description: '',
      available: true,
    })
    expect(next.id).toBe(5)
  })

  it('update แก้เฉพาะฟิลด์ที่ส่งมา และส่ง available: false ได้', async () => {
    const service = freshService()
    const updated = await service.update(2, { available: false })
    expect(updated).toMatchObject({ id: 2, name: 'Latte', price: 65, available: false })
    const renamed = await service.update(2, { price: 68 })
    expect(renamed).toMatchObject({ name: 'Latte', price: 68, available: false })
  })

  it('update คืน undefined เมื่อไม่พบ id', async () => {
    const service = freshService()
    expect(await service.update(999, { available: false })).toBeUndefined()
  })

  it('remove ลบเมนูตาม id และคืน false เมื่อไม่พบ', async () => {
    const service = freshService()
    expect(await service.remove(2)).toBe(true)
    expect(await service.findById(2)).toBeUndefined()
    expect(await service.findAll()).toHaveLength(2)
    expect(await service.remove(999)).toBe(false)
  })
})

describe('Route /api/coffees (เรียกผ่าน CoffeeService)', () => {
  it('GET /api/coffees คืน 200 และ array ของเมนู', async () => {
    const app = createCoffeeRoutes(freshService())
    const res = await app.request('/')
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body).toHaveLength(3)
  })

  it('PATCH /api/coffees/:id ส่ง available: false แล้วได้ 200 และ available เป็น false', async () => {
    const app = createCoffeeRoutes(freshService())
    const res = await sendJson(app, 'PATCH', '/2', { available: false })
    expect(res.status).toBe(200)
    expect(await res.json()).toMatchObject({
      id: 2,
      name: 'Latte',
      price: 65,
      available: false,
    })
  })

  it('PATCH /api/coffees/999 คืน 404 เมื่อไม่พบเมนู', async () => {
    const app = createCoffeeRoutes(freshService())
    const res = await sendJson(app, 'PATCH', '/999', { available: false })
    expect(res.status).toBe(404)
    expect(await res.json()).toHaveProperty('error')
  })

  it('POST /api/coffees คืน 201 และ 400 เมื่อข้อมูลไม่ครบ', async () => {
    const app = createCoffeeRoutes(freshService())
    const created = await sendJson(app, 'POST', '/', {
      name: 'Matcha Latte',
      price: 75,
      type: 'frappe',
      description: 'ชาเขียวผสมนม',
    })
    expect(created.status).toBe(201)
    expect(created.headers.get('content-type')).toContain('application/json')
    const coffee = await created.json()
    expect(coffee).toMatchObject({ id: 4, name: 'Matcha Latte', available: true })

    const bad = await sendJson(app, 'POST', '/', { name: 'No Price' })
    expect(bad.status).toBe(400)
    expect(await bad.json()).toHaveProperty('error')
  })

  it('DELETE /api/coffees/:id คืน 204 และ 404 เมื่อไม่พบ', async () => {
    const app = createCoffeeRoutes(freshService())
    const removed = await app.request('/1', { method: 'DELETE' })
    expect(removed.status).toBe(204)
    const missing = await app.request('/999', { method: 'DELETE' })
    expect(missing.status).toBe(404)
  })
})

describe('app.ts (ประกอบ Route /api/coffees ถูกต้อง)', () => {
  it('GET /api/coffees และ PATCH /api/coffees/2 ผ่าน app ตัวจริง', async () => {
    const list = await app.request('/api/coffees')
    expect(list.status).toBe(200)
    expect(await list.json()).toHaveLength(3)

    const patched = await app.request('/api/coffees/2', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ available: false }),
    })
    expect(patched.status).toBe(200)
    expect(await patched.json()).toMatchObject({ id: 2, name: 'Latte', available: false })
  })
})
