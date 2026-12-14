# KisanQue — Project Architecture

## 1. Architectural Overview

KisanQue uses a decoupled **client–server MERN architecture** where the **React + Vite frontend** and **Node.js + Express + Socket.IO backend** operate as independent applications communicating over HTTPS REST APIs and WebSockets (Socket.IO), backed by **MongoDB Atlas**.

```text
+-------------------------------------------------------------------+
|                        React + Vite Frontend                      |
|  Farmer Dashboard | Centre Admin Dashboard | Govt Officer Portal  |
|        (Tailwind CSS + Lucide Icons + react-i18next [en/hi/mr])   |
+-------------------+-------------------------------+---------------+
                    | REST API (JSON + JWT)         | WebSocket (Socket.IO)
                    v                               v
+-------------------------------------------------------------------+
|              Node.js + Express.js Backend (MVC + Services)        |
|   Routes -> Validators -> Auth/Role Middleware -> Controllers     |
|           -> Services (Capacity, QR Token, Queue) -> Models       |
|           -> Socket.IO Server (Live Queue & Notifications)        |
+-----------------------------------+-------------------------------+
                                    | Mongoose ODM
                                    v
+-------------------------------------------------------------------+
|                         MongoDB Atlas                             |
|   Users | ProcurementCentres | Slots | Bookings | ProcurementRecs |
+-------------------------------------------------------------------+
```

---

## 2. Core User Roles (Synopsis Section 3 & Fig. 4.1)

1. **Farmer**
   - Register & log in, manage profile.
   - Enter crop details and book an available slot at a procurement centre.
   - Receive a unique digital token and QR code.
   - Track live queue position, procurement stages, and recorded payment status.
2. **Procurement Centre Admin**
   - Manage procurement centres, slots, and maximum capacities.
   - Verify farmer tokens / QR codes on arrival.
   - Update queue positions/statuses and procurement stages (`arrived`, `weighing`, `accepted`, `completed`).
   - Record payment status.
3. **Government Department Officer**
   - Monitor all procurement centres.
   - View basic reports and track centre performance.

---

## 3. Feature Modules (Incremental Build Plan)

| Module | Scope | Synopsis Reference |
|---|---|---|
| **Module 1: Auth & Multilingual Shell** | JWT + bcrypt auth, Farmer registration, all-role login, protected routes, `en`/`hi`/`mr` `react-i18next` setup. | Sec. 3 #1, Table 4.1, Table 5.1 Week 1 |
| **Module 2: Centres, Slots & Profile** | Farmer profile, Procurement Centre CRUD, Slot creation with `maxCapacity`, slot availability browsing. | Sec. 1, Sec. 3 #2, Sec. 6.2, Table 5.1 Week 2–3 |
| **Module 3: Capacity Booking & QR Tokens** | Capacity-checked slot booking, unique token & QR code generation, Admin QR/token verification on arrival. | Sec. 1, Fig. 4.1, Table 4.1, Table 6.1 |
| **Module 4: Live Queue & Socket.IO** | Queue management, real-time queue position updates, in-app notifications via Socket.IO. | Sec. 4.1, Sec. 4.2 #5, Fig. 4.1, Table 6.2 |
| **Module 5: Procurement & Payment Tracking** | Procurement stage progression (`arrived` → `weighing` → `accepted` → `completed`) and centre payment status tracking. | Sec. 1, Table 5.1 Week 4–5, Table 6.1 |
| **Module 6: Officer Monitoring & Reports** | Multi-centre monitoring dashboard and basic performance reports. | Sec. 3 #4, Fig. 4.1, Table 6.2 |

---

## 4. Scope Boundaries (Synopsis Section 6.3, Table 6.2)

- **Included:** Centre & slot management with capacity limits, booking tokens & QR verification, live queue tracking & Socket.IO updates, procurement & payment status tracking, multilingual website (`en`/`hi`/`mr`), basic officer reports.
- **Excluded (Future Work):** Direct payment gateway integration, SMS/WhatsApp notifications, predicted waiting time, mobile application, advanced analytics, additional regional languages.
