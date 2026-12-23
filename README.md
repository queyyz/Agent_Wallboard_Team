# Agent Wallboard Team

REST API สำหรับจัดการพนักงาน Call Center (agent) และติดตามสถานะการทำงานของแต่ละคน เช่น ว่าง กำลังรับสาย หรือพัก เพื่อนำไปแสดงบน wallboard

ตอนนี้โปรเจกต์อยู่ใน **Phase 1** มีเฉพาะส่วน backend และเก็บข้อมูลในหน่วยความจำ ยังไม่มีฐานข้อมูลและหน้าเว็บ

## ทำอะไรได้บ้าง

- เพิ่ม ดู แก้ไข และลบ agent
- กรองรายชื่อตามสถานะและแผนก
- เปลี่ยนสถานะ โดยตรวจว่าเปลี่ยนจากสถานะเดิมได้จริงหรือไม่
- สรุปจำนวนและเปอร์เซ็นต์ของ agent ในแต่ละสถานะ
- ตรวจข้อมูลที่ส่งเข้ามา และตอบ error ในรูปแบบเดียวกันทุก endpoint

## เทคโนโลยีที่ใช้

| ส่วน | เครื่องมือ |
| ---- | ---------- |
| Server | Node.js, Express 5 |
| ตรวจสอบข้อมูล | Joi |
| ความปลอดภัย | Helmet, CORS |
| Log | Morgan |
| Test | Node.js test runner (`node --test`) |

## เริ่มใช้งาน

ต้องมี [Node.js](https://nodejs.org/) เวอร์ชัน 20 ขึ้นไป

```bash
git clone https://github.com/queyyz/Agent_Wallboard_Team.git
cd Agent_Wallboard_Team/development/agent-wallboard-api
npm install
cp .env.example .env
npm run dev
```

เปิด <http://localhost:3001/api/health> ถ้าเห็น `"status":"OK"` แสดงว่าพร้อมใช้งาน

เมื่อเริ่ม server จะมี agent ตัวอย่าง 3 คน ข้อมูลที่เพิ่มหรือแก้ไขจะกลับเป็นค่าเริ่มต้นทุกครั้งที่ restart

### คำสั่ง

รันในโฟลเดอร์ `development/agent-wallboard-api`

| คำสั่ง | ใช้ทำอะไร |
| ------ | --------- |
| `npm run dev` | รันแบบพัฒนา server จะ restart เองเมื่อแก้โค้ด |
| `npm start` | รันแบบปกติ |
| `npm test` | รัน test ของ API |

### ตัวแปรใน `.env`

| ตัวแปร | ค่าเริ่มต้น | ความหมาย |
| ------ | ----------- | -------- |
| `PORT` | `3001` | พอร์ตของ API |
| `NODE_ENV` | `development` | ถ้าเป็น `production` จะปิด request log ของ Morgan และซ่อนรายละเอียด error 500 |
| `FRONTEND_URL` | `http://localhost:3000` | ที่อยู่หน้าเว็บที่อนุญาตให้เรียก API จากเบราว์เซอร์ (CORS) |

> API นี้ยังไม่มีระบบ login ใครที่เข้าถึง server ได้ก็แก้ข้อมูลได้ และ log มีข้อมูล agent เช่นอีเมลแม้ตั้งเป็น `production` จึงควรใช้ในเครื่องหรือเครือข่ายภายในเท่านั้น

## API

| Method | Path | ใช้ทำอะไร |
| ------ | ---- | --------- |
| GET | `/api/health` | ตรวจว่า server ทำงานอยู่ |
| GET | `/api/docs` | รายการ endpoint แบบ JSON |
| GET | `/api/agents` | รายชื่อ agent กรองด้วย `?status=` และ `?department=` ได้ |
| GET | `/api/agents/status/summary` | สรุปจำนวน agent ตามสถานะ |
| GET | `/api/agents/:id` | ข้อมูล agent หนึ่งคน |
| POST | `/api/agents` | เพิ่ม agent |
| PUT | `/api/agents/:id` | แก้ไขชื่อ อีเมล แผนก หรือทักษะ |
| PATCH | `/api/agents/:id/status` | เปลี่ยนสถานะ |
| DELETE | `/api/agents/:id` | ลบ agent |

`:id` คือค่า `id` ที่ได้จาก `GET /api/agents` ไม่ใช่ `agentCode`

### ตัวอย่าง

ตัวอย่างนี้ใช้ได้กับ bash หรือ Git Bash

เพิ่ม agent:

```bash
curl -X POST http://localhost:3001/api/agents \
  -H "Content-Type: application/json" \
  -d '{"agentCode":"A100","name":"Somchai Jaidee","email":"somchai@example.com","department":"Sales","skills":["Thai"]}'
```

ผลลัพธ์ (ตัดบาง field ออก):

```json
{
  "success": true,
  "message": "Agent created successfully",
  "timestamp": "2026-12-23T19:49:27.167Z",
  "data": {
    "id": "1798055367167u78lhn1jg",
    "agentCode": "A100",
    "name": "Somchai Jaidee",
    "department": "Sales",
    "status": "Available"
  }
}
```

เปลี่ยนสถานะ (แทน `<id>` ด้วย id ที่ได้):

```bash
curl -X PATCH http://localhost:3001/api/agents/<id>/status \
  -H "Content-Type: application/json" \
  -d '{"status":"Break","reason":"Lunch"}'
```

### ข้อมูลของ agent

เงื่อนไข “จำเป็น” ใช้ตอนเพิ่ม agent (POST) ส่วนตอนแก้ไข (PUT) ส่งเฉพาะ field ที่ต้องการแก้อย่างน้อย 1 field

| Field | เงื่อนไข |
| ----- | -------- |
| `agentCode` | จำเป็น ตัวพิมพ์ใหญ่ 1 ตัวตามด้วยเลข 3 หลัก เช่น `A001` ห้ามซ้ำ และแก้ภายหลังไม่ได้ |
| `name` | จำเป็น 2–100 ตัวอักษร |
| `email` | จำเป็น ต้องเป็นอีเมลที่ถูกรูปแบบ |
| `department` | `Sales`, `Support`, `Technical`, `General` หรือ `Supervisor` ถ้าไม่ส่งจะเป็น `General` |
| `skills` | รายการข้อความ แต่ละรายการ 2–50 ตัวอักษร |

### การเปลี่ยนสถานะ

ส่ง `status` (จำเป็น) และ `reason` (ไม่บังคับ ไม่เกิน 200 ตัวอักษร) โดย agent ใหม่เริ่มที่ `Available`

| จาก | เปลี่ยนเป็นได้ |
| --- | -------------- |
| `Available` | `Busy`, `Break`, `Not Ready`, `Offline` |
| `Busy` | `Available`, `Wrap`, `Not Ready` |
| `Wrap` | `Available`, `Not Ready` |
| `Break` | `Available`, `Not Ready` |
| `Not Ready` | `Available`, `Offline` |
| `Offline` | `Available` |

### รหัส error

| รหัส | สาเหตุ |
| ---- | ------ |
| 400 | ข้อมูลไม่ครบหรือผิดรูปแบบ หรือเปลี่ยนสถานะข้ามขั้น |
| 404 | ไม่พบ agent หรือ path ที่เรียก |
| 409 | `agentCode` ซ้ำ |
| 413 | ข้อมูลที่ส่งมาใหญ่เกินไป (JSON จำกัดที่ 10 MB) |

## โครงสร้างโปรเจกต์

```text
development/agent-wallboard-api/
├── server.js        จุดเริ่มต้นของ server
├── routes/          กำหนด path ของ API
├── controllers/     การทำงานของแต่ละ endpoint
├── middleware/      ตรวจข้อมูล จัดการ error และจับเวลา request
├── models/          โครงสร้างข้อมูล agent และข้อมูลตัวอย่าง
├── utils/           ค่าคงที่และรูปแบบ response
└── test/            test ของ API
```

## ผู้จัดทำ

งานกลุ่มโดย [Nutthavirot](https://github.com/Nutthavirot) และ [queyyz](https://github.com/queyyz)
