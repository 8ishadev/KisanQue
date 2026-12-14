# KisanQue: A Smart Farmer Procurement Scheduling and Live Queue Management System

> **MCA Mini Project (Semester I, Academic Year 2026–2027)**  
> **Submitted by:** Isha Devendra (Roll No.: MCA2607)  
> **Under the guidance of:** Prof. Dr. Omprakash Mandge  
> **Department of MCA, MET Institute of Computer Science (Affiliated to University of Mumbai)**

---

## Overview

**KisanQue** is a web-based MERN stack portal designed to reduce long waiting times and overcrowding at government crop procurement centres. It supports three user roles:

1. **Farmer** — Register, manage profile, enter crop details, book capacity-checked procurement slots, receive a unique digital token + QR code, track live queue position and procurement stages in real time, and view payment status.
2. **Procurement Centre Admin** — Manage procurement centres, create slots with capacity limits, verify farmer QR/tokens on arrival, update live queue positions/statuses, and update procurement stages (`arrived`, `weighing`, `accepted`, `completed`) and payment status.
3. **Government Department Officer** — Monitor all procurement centres, track centre performance, and view basic reports.

The interface supports **English**, **Hindi**, and **Marathi** via `react-i18next`, and uses **Socket.IO** for real-time queue and procurement notifications.

---

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, JavaScript, Lucide React, `react-i18next`, `socket.io-client`, QR Code library
- **Backend:** Node.js, Express.js, JavaScript (MVC + Services architecture), Socket.IO
- **Database:** MongoDB Atlas, Mongoose
- **Security:** JWT authentication, `bcrypt` password hashing, role-based access control

---

## Project Structure

```text
KisanQue/
├── frontend/     # Independent React + Vite client
├── backend/      # Independent Node.js + Express + Socket.IO API server
├── docs/         # Architecture, DB design, API, setup, and deployment docs
├── README.md
└── .gitignore
```

---

## Documentation

- [Project Architecture](docs/project-architecture.md)
- [Database Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
- [Setup Instructions](docs/setup-instructions.md)
- [Deployment Documentation](docs/deployment-documentation.md)
