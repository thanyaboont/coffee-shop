import { describe, it, expect } from 'vitest'
import { app } from '../app.ts'

// app.request() ส่ง Request เข้า app โดยตรง ไม่ต้องเปิด server จริง
function sendJson(method: string, path: string, body: unknown) {
  return app.request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('GET /api/coffees', () => {
  it('ตอบ 200 และเป็น array', async () => {
    const res = await app.request('/api/coffees')
    expect(res.status).toBe(200)
    expect(Array.isArray(await res.json())).toBe(true)
  })
})

describe('POST /api/coffees', () => {
  it('สร้างเมนูใหม่ได้ 201 แล้ว GET ตาม id ได้ 200', async () => {
    const created = await sendJson('POST', '/api/coffees', {
      name: 'Matcha Latte',
      price: 75,
      type: 'frappe',
      description: 'ชาเขียวผสมนม',
    })
    expect(created.status).toBe(201)
    const coffee = await created.json()
    expect(coffee).toMatchObject({
      name: 'Matcha Latte',
      price: 75,
      available: true,
    })

    const found = await app.request(`/api/coffees/${coffee.id}`)
    expect(found.status).toBe(200)
  })

  it('ข้อมูลไม่ครบได้ 400', async () => {
    const res = await sendJson('POST', '/api/coffees', { name: 'No Price' })
    expect(res.status).toBe(400)
    expect(await res.json()).toHaveProperty('error')
  })
})

describe('PATCH /api/coffees/:id', () => {
  it('แก้ available เป็น false ได้', async () => {
    const created = await sendJson('POST', '/api/coffees', {
      name: 'Test Patch',
      price: 40,
      type: 'hot',
    })
    const coffee = await created.json()

    const updated = await sendJson('PATCH', `/api/coffees/${coffee.id}`, { available: false })
    expect(updated.status).toBe(200)
    expect(await updated.json()).toMatchObject({ available: false })
  })

  it('แก้ไข id ที่ไม่มีอยู่ได้ 404', async () => {
    const res = await sendJson('PATCH', '/api/coffees/999', { available: false })
    expect(res.status).toBe(404)
    expect(await res.json()).toHaveProperty('error')
  })
})

describe('DELETE /api/coffees/:id', () => {
  it('ลบ id ที่ไม่มีได้ 404', async () => {
    const res = await app.request('/api/coffees/999', { method: 'DELETE' })
    expect(res.status).toBe(404)
    expect(await res.json()).toHaveProperty('error')
  })
})
