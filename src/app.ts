import { Hono } from 'hono'
import { coffeeRoutes } from './routes/coffees.ts'

export type { Coffee, CoffeeType, CoffeeRepository, NewCoffee } from './services/CoffeeService.ts'

// app.ts ทำหน้าที่ประกอบ Route เท่านั้น ไม่มี Business Logic และไม่เก็บข้อมูล
// ทุก endpoint อยู่ใต้ /api
export const app = new Hono()
  .get('/api/hello', (c) => c.json({ message: 'Hello Hono server' }))
  .route('/api/coffees', coffeeRoutes)

// ใช้กับ Hono RPC และการทดสอบ
export type AppType = typeof app
