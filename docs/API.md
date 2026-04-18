# MediQueue API Notes

## Swagger

- OpenAPI JSON: `/v3/api-docs`
- Swagger UI: `/swagger-ui/index.html`

## Auth Service

- `POST /api/auth/register`
  - body: `{ fullName, email, password, role }`
- `POST /api/auth/login`
  - body: `{ email, password }`
  - returns JWT and user profile

## Appointment Service

- `POST /api/appointments` (PATIENT)
  - body: `{ doctorId, appointmentDate, timeSlot }`
- `GET /api/appointments/history` (PATIENT)
- `GET /api/appointments/doctor/{doctorId}/daily?date=YYYY-MM-DD` (DOCTOR/ADMIN)
- `PATCH /api/appointments/{appointmentId}/status?status=IN_PROGRESS|COMPLETED|NO_SHOW` (DOCTOR/ADMIN)

## Queue Service

- `GET /api/queue/{doctorId}?date=YYYY-MM-DD`
- `POST /api/queue/{doctorId}/rebuild?date=YYYY-MM-DD`

Queue snapshot response includes:
- doctor and date metadata
- queue items with position and estimated wait minutes

## Doctor/Admin

- `GET /api/doctors`
- `POST /api/doctors` (ADMIN)
- `PUT /api/doctors/{doctorId}` (ADMIN)
- `PATCH /api/doctors/{doctorId}/delay?delayMinutes=15&date=YYYY-MM-DD` (DOCTOR/ADMIN)
- `DELETE /api/doctors/{doctorId}` (ADMIN)
- `GET /api/admin/users` (ADMIN)
- `GET /api/admin/patients` (ADMIN)
- `GET /api/analytics/daily?date=YYYY-MM-DD` (ADMIN)
