# coffee-shop

โปรเจกต์ระบบร้านกาแฟ (Coffee Shop) สำหรับรายวิชาการโปรแกรมฝั่งเซิร์ฟเวอร์
พัฒนาเป็นโปรเจกต์ต่อเนื่องทุกบท เริ่มจากเมนูกาแฟที่เขียนด้วย TypeScript ในบทที่ 2
และมี Web Server ด้วย Hono ในบทที่ 4

- ชื่อ-นามสกุล: ธันยบูรณ์ ทิวาพรภานุกูล
- รหัสนักศึกษา: 67312786
- Repository: https://github.com/thanyaboont/coffee-shop

## โครงสร้าง

```text
coffee-shop/
├── src/                # โปรแกรมเมนูกาแฟจากบทที่ 2 (CLI)
├── server/             # Web Server Coffee Shop API ด้วย Hono (บทที่ 4)
│   ├── src/
│   │   ├── app.ts      # สร้างแอปและกำหนด Route ทั้งหมด
│   │   ├── index.ts    # เปิดเซิร์ฟเวอร์ที่พอร์ต 8081
│   │   └── test/
│   │       └── coffees.test.ts
│   ├── package.json
│   └── tsconfig.json
├── docs/
│   └── coffees.http    # คำขอสำหรับ VS Code REST Client
└── screenshots/
```

## บทที่ 2: โปรแกรมเมนู (CLI)

โปรแกรมจัดการเมนูร้านกาแฟ เก็บเมนูไว้ในตัวแปรชุดและมีฟังก์ชันกับคลาสสำหรับ
ค้นหา เพิ่ม ลบ คิดยอดรวมออร์เดอร์ และคำนวณราคาเฉลี่ย

```bash
npm install
npm run typecheck
npm start
```

หรือรันไฟล์ตรง ๆ ด้วย Node.js

```bash
node src/app.ts
```

## บทที่ 4: Coffee Shop API ด้วย Hono

Web Server ที่เก็บข้อมูลกาแฟไว้ใน array ในหน่วยความจำ (ข้อมูลหายเมื่อปิดเซิร์ฟเวอร์)
ใช้ Hono กับ `@hono/node-server` แยก `app.ts` (Route) กับ `index.ts` (เปิดพอร์ต)

### คำสั่งในโฟลเดอร์ server/

```bash
cd server
npm install
npm run dev        # node --watch src/index.ts (รีสตาร์ทเมื่อแก้ไฟล์)
npm start          # รันปกติที่ http://localhost:8081
npm run typecheck  # tsc --noEmit
npm test           # vitest run
```

ถ้าต้องการเปลี่ยนพอร์ต ให้ตั้ง Environment Variable `PORT` เช่นใน PowerShell
`$env:PORT=3000; npm run dev`

### Endpoint

ข้อมูลกาแฟมีฟิลด์ `id`, `name`, `price`, `type` (`'hot' | 'iced' | 'frappe'`),
`description` และ `available` ข้อผิดพลาดทุกกรณีตอบ JSON รูปแบบ `{ "error": "ข้อความ" }`

| Method | Path | สำเร็จ | ผิดพลาด |
|---|---|---|---|
| GET | `/api/coffees` | 200 + array ของเมนู | - |
| GET | `/api/coffees/:id` | 200 + เมนูหนึ่งรายการ | 404 |
| POST | `/api/coffees` | 201 + เมนูที่สร้าง | 400 เมื่อขาด name, price หรือ type |
| PATCH | `/api/coffees/:id` | 200 + เมนูที่แก้ | 404 |
| DELETE | `/api/coffees/:id` | 204 ไม่มี Body | 404 |

หมายเหตุของ POST: ถ้าไม่ส่ง `description` จะใช้ `''` และถ้าไม่ส่ง `available` จะใช้ `true`
ส่วน PATCH แก้เฉพาะฟิลด์ที่ส่งมา (ส่ง `available: false` ได้) ใช้ `!== undefined` ในการตรวจ

### ทดสอบด้วย REST Client

เปิดไฟล์ `docs/coffees.http` ใน VS Code ที่ติดตั้งส่วนขยาย REST Client
แล้วคลิก **Send Request** เหนือแต่ละคำขอ (มีครบทั้ง 5 Endpoint และกรณีผิดพลาด 400/404)

### ภาพหน้าจอ

- `screenshots/lab04-post-201.png` — POST /api/coffees ได้ 201 Created
- `screenshots/lab04-get-404.png` — GET /api/coffees/999 ได้ 404
- `screenshots/lab04-test.png` — ผล `npm test` ผ่านทั้งหมด
