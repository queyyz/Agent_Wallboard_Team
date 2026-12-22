# Agent Wallboard API - Enhanced Phase 1

> Professional Node.js API สำหรับจัดการ Call Center Agents แบบ Real-time

## ✨ Features Enhanced
- 🏗️ Professional MVC project structure  
- ✅ Input validation with Joi
- 🛡️ Security middleware (Helmet)
- 📝 Request logging และ performance monitoring
- ⚠️ Global error handling
- 📊 Consistent API response format

## 🚀 Quick Start

```bash
# 1. Clone และ install dependencies
npm install

# 2. สร้าง environment file
cp .env.example .env

# 3. Start development server
npm run dev

# 4. Test API
curl http://localhost:3001/api/health
```

## 🧪 Tests

```bash
npm test
```

## 📡 Endpoints

| Method | Path | Description |
| ------ | ---- | ----------- |
| GET | `/api/health` | Health check |
| GET | `/api/docs` | API documentation |
| GET | `/api/agents` | List agents (`?status=`, `?department=`) |
| GET | `/api/agents/status/summary` | Status summary |
| GET | `/api/agents/:id` | Get an agent |
| POST | `/api/agents` | Create an agent |
| PUT | `/api/agents/:id` | Update an agent |
| PATCH | `/api/agents/:id/status` | Change status |
| DELETE | `/api/agents/:id` | Delete an agent |

ข้อมูลเก็บในหน่วยความจำ (Phase 1) จึงกลับเป็นค่าเริ่มต้นทุกครั้งที่ restart server

> อย่า commit `node_modules/` และ `.env`