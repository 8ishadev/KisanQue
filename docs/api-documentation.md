# KisanQue — API & Socket.IO Documentation

Base URL (local): `http://localhost:5000/api`  
Protected routes require header: `Authorization: Bearer <jwt_token>`

---

## 1. REST Endpoints (Planned Across Modules 1–6)

### Auth & Profile (`/api/auth`, `/api/profile`) — Module 1 & 2
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new `farmer` account |
| `POST` | `/api/auth/login` | Public | Login for `farmer`, `admin`, or `officer`; returns JWT |
| `GET` | `/api/auth/me` | Authenticated | Get currently authenticated user |
| `GET` | `/api/profile` | Farmer | Get farmer profile details |
| `PUT` | `/api/profile` | Farmer | Update farmer profile & preferred language |

### Centres & Slots (`/api/centres`, `/api/slots`) — Module 2
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/centres` | Authenticated | List active procurement centres |
| `POST` | `/api/centres` | Admin | Create a procurement centre |
| `PUT` | `/api/centres/:id` | Admin | Update procurement centre |
| `GET` | `/api/slots` | Authenticated | List slots (filter by `centreId`, `date`) with remaining capacity |
| `POST` | `/api/slots` | Admin | Create a slot with `maxCapacity` |
| `PATCH` | `/api/slots/:id` | Admin | Update slot capacity or open/closed status |

### Bookings & QR Token Verification (`/api/bookings`) — Module 3
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/bookings` | Farmer | Capacity-checked slot booking + crop details; returns token & QR |
| `GET` | `/api/bookings/my` | Farmer | Get farmer's bookings and tokens |
| `GET` | `/api/bookings/centre/:centreId` | Admin | View bookings for a centre/date |
| `POST` | `/api/bookings/verify` | Admin | Verify farmer booking by QR payload or `tokenNumber` |

### Queue Management (`/api/queue`) — Module 4
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/queue/centre/:centreId` | Authenticated | View live queue for a centre |
| `PATCH` | `/api/queue/:bookingId` | Admin | Update farmer's `queuePosition` and `queueStatus`; emits Socket.IO event |

### Procurement & Payment Status (`/api/procurement`) — Module 5
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/procurement/my` | Farmer | View farmer's procurement stages and payment status |
| `GET` | `/api/procurement/centre/:centreId` | Admin | List procurement records at centre |
| `PATCH` | `/api/procurement/:bookingId/stage` | Admin | Update stage (`arrived`, `weighing`, `accepted`, `completed`) & weight |
| `PATCH` | `/api/procurement/:bookingId/payment` | Admin | Update centre-recorded payment status (`pending`, `initiated`, `paid`) |

### Government Officer Reports (`/api/reports`) — Module 6
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/reports/overview` | Officer | Multi-centre summary counts (bookings, active queues, completed, paid) |
| `GET` | `/api/reports/centres` | Officer | Per-centre performance breakdown |

### Health Check
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server & DB health check for Render monitoring |

---

## 2. Socket.IO Real-Time Events (Module 4 & 5)

- **Client -> Server:**
  - `join:centre` (`{ centreId }`) — Subscribe to live queue updates for a centre.
  - `join:farmer` (`{ farmerId }`) — Subscribe to personal booking/procurement/payment notifications.
- **Server -> Client:**
  - `queue:updated` — Broadcast when queue positions or statuses change at a centre.
  - `procurement:updated` — Sent when Admin updates `arrived` / `weighing` / `accepted` / `completed` or payment status.
  - `notification:new` — In-app notification message for the farmer.
