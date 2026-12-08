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

## Caching & Event-Driven Implementation (Task 5a & 5c)
- **In-memory cache (`backend/utils/cache.js`, `backend/controllers/doctorController.js`)**: `GET /api/v1/doctors` caches the doctor list under key `doctors:all` with a 60-second TTL (`node-cache`) and sets `X-Cache: MISS` or `HIT`. `PATCH /api/v1/doctors/:id` calls `cache.del('doctors:all')` to invalidate stale availability.
- **Event-driven reminder (`backend/events/appointmentEvents.js`, `backend/listeners/reminderListener.js`, `backend/controllers/appointmentController.js`, `backend/server.js`)**: Registered once at startup in `server.js`, `POST /api/v1/appointments` emits `appointment-booked` after saving and immediately returns `201`, while `reminderListener.js` runs a non-blocking 2-second simulated SMS delay (`[REMINDER] start` / `[REMINDER] done`) wrapped in `try/catch`.

## Scaling analysis (Task 5d)
Running 3 backend instances behind a load balancer breaks in-process state in our current setup:
- **`node-cache` (`backend/utils/cache.js`)**: Each instance holds its own private memory cache, so `PATCH /api/v1/doctors/:id` only clears the cache on the instance that handled it while the other two serve stale availability for up to 60s; replace with a shared **Redis** cache.
- **`EventEmitter` (`backend/events/appointmentEvents.js`)**: Events only fire inside the originating process and pending reminders are lost if that instance crashes; replace with a durable message queue (**RabbitMQ** or **BullMQ** on Redis) consumed by separate worker processes.
- **Slot-clash check (`backend/controllers/appointmentController.js`)**: Our `Appointment.findOne` followed by `Appointment.create` has a race condition where two concurrent requests on different instances both see the slot as free and double-book; add a **unique partial index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (`partialFilterExpression: { status: { $ne: 'cancelled' } }`) or use an atomic transaction, mapping duplicate-key errors (`11000`) to `409`.
- **Stateless service design**: Moving cache, queues, and uniqueness locks out of process memory into shared backing services (while keeping auth stateless via JWT) ensures any instance can handle any request and scale horizontally behind the load balancer.
