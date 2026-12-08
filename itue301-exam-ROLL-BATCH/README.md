# MediSlot - Clinic Appointment Booking (ITUE301 Set B)

Stack: React (Vite) + Express.js + MongoDB (Mongoose), jsonwebtoken, bcrypt, node-cache, Node.js EventEmitter.

## Run steps

### MongoDB setup
1. Install MongoDB locally (or create a free Atlas cluster).
2. Copy the connection string into `backend/.env` as `MONGO_URI`.

### Backend
```
cd backend
npm install
cp .env.example .env      # then edit MONGO_URI, JWT_SECRET, PORT
npm run seed              # 4 doctors (1 unavailable) + doctor login
npm start                 # or: node server.js
```
Doctor login created by the seed: `doctor@medislot.com` / `Doctor@123` (role set directly in MongoDB).

### Frontend
```
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

## API (base `/api/v1`)
| Method | Endpoint | Access |
|---|---|---|
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /doctors | Public (cached 60s) |
| PATCH | /doctors/:id | Doctor |
| POST | /appointments | Patient |
| GET | /appointments/my | Patient |
| PATCH | /appointments/:id/cancel | Owner only |
| PATCH | /appointments/:id/status | Doctor |

## Richardson Maturity Model
Level 2.
The API uses separate resources (`/doctors`, `/appointments`) with proper HTTP verbs and status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
It does not return hypermedia links (HATEOAS), so it does not reach Level 3.

## Bundle size (Task 2)
| Build | Main JS bundle |
|---|---|
| Before lazy loading (static import of DoctorPanel) | 175.38 kB |
| After lazy loading (React.lazy + Suspense) | 176.07 kB (+ separate DoctorPanel chunk 0.46 kB) |

## Cache timing (Task 5b), GET /api/v1/doctors
| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 32 | 22 |
| 2 | 25 | 26 |
| 3 | 0 | 16 |
| Average | 19 | 21.33 |

Interpretation: MISS averaged 19 ms and HIT averaged 21.33 ms, so there was no meaningful speedup. With a local MongoDB and only 4 doctor documents, the database query takes about 1 to 2 ms, so the total time is dominated by HTTP and tool overhead. The cache would show a larger gain with a remote database (Atlas), more data, or heavier traffic.

## Scaling analysis (Task 5d)
- node-cache lives inside one process. With 3 instances each has its own copy, so a doctor's PATCH clears the cache only on one instance and the others serve stale availability for up to 60s. Replace with a shared cache such as Redis.
- The in-process EventEmitter only reaches listeners in the same instance, and a crash loses pending reminders. Replace with a message queue (RabbitMQ, or Redis-based BullMQ) with a separate worker.
- The slot-clash check is findOne then create, so two instances can both see "free" and both insert (race condition). Add a unique partial index on (doctorId, date, timeSlot) for non-cancelled appointments, or use an atomic upsert/transaction, and map the duplicate-key error to 409.
- Stateless design: instances must keep no state in memory that others need. State (cache, queue, locks) moves to shared services, so any instance can serve any request and the load balancer can add or remove instances freely. JWT already helps because no session is stored on the server.
