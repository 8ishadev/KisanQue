# KisanQue — Database Design (MongoDB + Mongoose)

This schema design corresponds directly to **Fig. 4.1 (MongoDB Data Storage)** and **Table 4.1 / Table 6.1** in the synopsis.

---

## 1. Collections & Relationships

```text
User (1) ──────< (N) Booking
ProcurementCentre (1) ──────< (N) Slot
ProcurementCentre (1) ──────< (N) Booking
Slot (1) ──────< (N) Booking  [enforced by maxCapacity]
Booking (1) ────── (1) ProcurementRecord
```

---

## 2. Collection Schemas

### 2.1 `users` (`User.js`)
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String (required) | Full name |
| `email` | String (required, unique) | Login identifier (lowercase, trimmed) |
| `passwordHash` | String (required) | Hashed using `bcrypt` |
| `role` | Enum (`farmer`, `admin`, `officer`) | Role-based access control |
| `phone` | String | Contact number |
| `village` / `district` / `state` | String | Farmer profile address details |
| `preferredLanguage` | Enum (`en`, `hi`, `mr`) | Default `en` |
| `assignedCentre` | ObjectId -> `ProcurementCentre` | Optional centre assignment for `admin` |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

### 2.2 `procurementcentres` (`ProcurementCentre.js`)
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String (required) | Centre name |
| `code` | String (required, unique) | Short centre code (e.g., `MUM-01`) |
| `district` | String (required) | District name |
| `state` | String (required) | State name |
| `address` | String (required) | Physical address |
| `supportedCrops` | `[String]` | Crops procured at this centre |
| `isActive` | Boolean | Default `true` |
| `createdBy` | ObjectId -> `User` | Admin reference |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

### 2.3 `slots` (`Slot.js`)
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `centre` | ObjectId -> `ProcurementCentre` (required) | Parent centre |
| `date` | String (`YYYY-MM-DD`, required) | Procurement date |
| `startTime` | String (`HH:mm`, required) | Slot start time |
| `endTime` | String (`HH:mm`, required) | Slot end time |
| `maxCapacity` | Number (required, min 1) | Maximum bookings allowed |
| `bookedCount` | Number (default 0) | Atomically incremented on booking |
| `isOpen` | Boolean (default `true`) | Admin toggle |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

### 2.4 `bookings` (`Booking.js`)
Stores slot reservation, unique token, QR payload, and live queue state.

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `farmer` | ObjectId -> `User` (required) | Booking owner |
| `centre` | ObjectId -> `ProcurementCentre` (required) | Selected centre |
| `slot` | ObjectId -> `Slot` (required) | Selected slot |
| `cropName` | String (required) | Crop being brought |
| `expectedQuantityKg` | Number (required, min 1) | Estimated produce quantity |
| `tokenNumber` | String (required, unique) | Unique human-readable token (e.g., `KQ-20261214-0001`) |
| `qrCodeData` | String (required) | Base64 data URL or verification payload |
| `isVerified` | Boolean (default `false`) | Set `true` when Admin verifies QR/token |
| `verifiedAt` | Date | Timestamp of arrival verification |
| `queuePosition` | Number | Current queue position at centre |
| `queueStatus` | Enum (`booked`, `checked_in`, `in_queue`, `called`, `completed`, `cancelled`) | Live queue state |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

### 2.5 `procurementrecords` (`ProcurementRecord.js`)
| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `booking` | ObjectId -> `Booking` (required, unique) | Linked booking |
| `farmer` | ObjectId -> `User` (required) | Farmer reference |
| `centre` | ObjectId -> `ProcurementCentre` (required) | Centre reference |
| `stage` | Enum (`arrived`, `weighing`, `accepted`, `completed`) | Synopsis Section 1 procurement stages |
| `actualWeightKg` | Number | Recorded during `weighing` |
| `remarks` | String | Optional centre notes |
| `paymentStatus` | Enum (`pending`, `initiated`, `paid`) | Recorded by centre (no online payment gateway) |
| `paymentAmount` | Number | Recorded payable amount |
| `paymentUpdatedAt` | Date | Last payment update timestamp |
| `updatedBy` | ObjectId -> `User` | Admin who updated the record |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |
