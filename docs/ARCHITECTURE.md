# MediQueue System Architecture

## System Overview

MediQueue is a hospital queue and appointment management system with real-time updates, designed for scalability and reliability.

```
┌─────────────────────────────────────────────────────────────────┐
│                          End Users                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Patients   │  │   Doctors    │  │   Admins     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└────────┬──────────────────────────────────┬───────────────────┘
         │                                  │
┌────────▼──────────────────────────────────▼──────────────────────┐
│                      Frontend Layer                             │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │   React + TypeScript + Vite Dashboard                     │ │
│  │   • Patient Dashboard & Booking                           │ │
│  │   • Doctor Dashboard & Appointments                       │ │
│  │   • Admin Analytics & Management                          │ │
│  │   • Real-time Queue Updates (WebSocket)                   │ │
│  │   • Charts & Visualizations (Recharts)                    │ │
│  └────────────────────────────────────────────────────────────┘ │
└────────┬──────────────────────────────────────────────────────────┘
         │ HTTP/REST + WebSocket
┌────────▼──────────────────────────────────────────────────────────┐
│                      Nginx Reverse Proxy                         │
│  • Load balancing                                               │
│  • SSL/TLS termination                                          │
│  • Static file serving                                          │
│  • WebSocket upgrade support                                    │
└────────┬──────────────────────────────────────────────────────────┘
         │
┌────────▼──────────────────────────────────────────────────────────┐
│                      Backend Layer                               │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │   Spring Boot 3 REST API                                   │  │
│  │   ┌──────────────────────────────────────────────────────┐ │  │
│  │   │  Controllers & DTOs                                 │ │  │
│  │   │  • AuthController - JWT authentication              │ │  │
│  │   │  • AppointmentController - Booking & management     │ │  │
│  │   │  • DoctorController - Doctor operations             │ │  │
│  │   │  • QueueController - Queue management               │ │  │
│  │   │  • AdminController - System management              │ │  │
│  │   └──────────────────────────────────────────────────────┘ │  │
│  │   ┌──────────────────────────────────────────────────────┐ │  │
│  │   │  Business Logic (Services)                          │ │  │
│  │   │  • AppointmentService - Booking logic               │ │  │
│  │   │  • QueueService - Queue calculation & management    │ │  │
│  │   │  • DoctorService - Doctor data management           │ │  │
│  │   │  • AuthService - JWT & security                     │ │  │
│  │   │  • AnalyticsService - Data aggregation              │ │  │
│  │   │  • NotificationService - Email alerts               │ │  │
│  │   └──────────────────────────────────────────────────────┘ │  │
│  │   ┌──────────────────────────────────────────────────────┐ │  │
│  │   │  Data Access Layer (JPA Repositories)               │ │  │
│  │   │  • AppointmentRepository                            │ │  │
│  │   │  • DoctorRepository                                 │ │  │
│  │   │  • QueueRepository                                  │ │  │
│  │   │  • UserRepository                                   │ │  │
│  │   └──────────────────────────────────────────────────────┘ │  │
│  │   ┌──────────────────────────────────────────────────────┐ │  │
│  │   │  WebSocket Configuration                            │ │  │
│  │   │  • STOMP message broker                             │ │  │
│  │   │  • Real-time queue updates                          │ │  │
│  │   │  • Live notification delivery                       │ │  │
│  │   └──────────────────────────────────────────────────────┘ │  │
│  │   ┌──────────────────────────────────────────────────────┐ │  │
│  │   │  Security & Authentication                          │ │  │
│  │   │  • Spring Security JWT authentication               │ │  │
│  │   │  • Role-based access control (RBAC)                 │ │  │
│  │   │  • Method-level authorization                       │ │  │
│  │   │  • CORS configuration                               │ │  │
│  │   └──────────────────────────────────────────────────────┘ │  │
│  │   ┌──────────────────────────────────────────────────────┐ │  │
│  │   │  Cross-Cutting Concerns                             │ │  │
│  │   │  • Exception handling & error responses             │ │  │
│  │   │  • Logging & auditing                               │ │  │
│  │   │  • Performance monitoring                           │ │  │
│  │   └──────────────────────────────────────────────────────┘ │  │
│  └────────────────────────────────────────────────────────────┘  │
└───┬────────────────────────────────────────────────────────────┬──┘
    │                                                            │
    │                         WebSocket                         │
    │                                                            │
┌───▼────────────────┬──────────────────────────┬────────────────▼──┐
│  PostgreSQL        │      Redis Cache         │   Email Service    │
│  ┌──────────────┐  │  ┌────────────────────┐  │  ┌──────────────┐  │
│  │   Database   │  │  │  Queue snapshots   │  │  │   SMTP       │  │
│  │   • Users    │  │  │  Session data      │  │  │   Emails     │  │
│  │   • Doctors  │  │  │  Cache warming     │  │  │   Templates  │  │
│  │   • Patients │  │  │  Performance opt   │  │  │              │  │
│  │  • Appt.     │  │  │                    │  │  │ (Optional)   │  │
│  │  • Tickets   │  │  │                    │  │  │              │  │
│  └──────────────┘  │  └────────────────────┘  │  └──────────────┘  │
└────────────────────┴──────────────────────────┴────────────────────┘
```

## Architecture Components

### 1. Frontend Layer

**Technology**: React 18 + TypeScript + Vite

**Key Modules**:
- **AppRouter**: Route configuration and navigation
- **Pages**: Role-specific dashboards
- **Components**: Reusable UI components
- **Hooks**: Custom React hooks for data fetching
- **Services**: API integration and state management

**Data Flow**:
```
User Input → Component → Hook (useQuery) → API Call → Backend
Backend Response → React Query Cache → UI Update
```

**WebSocket Flow**:
```
Frontend connects to /api/ws
Subscribe to /topic/queue/{doctorId}
Server publishes queue updates
Frontend receives and updates in real-time
```

### 2. Backend Layer

**Technology**: Spring Boot 3 + Spring Data JPA

**Core Modules**:

#### Authentication Module
- JWT token generation and validation
- Role-based access control (RBAC)
- Password encryption with bcrypt
- User registration and login

#### Appointment Module
- Create/update/delete appointments
- Appointment status management (BOOKED, IN_PROGRESS, COMPLETED, NO_SHOW)
- Appointment history tracking
- Doctor availability management

#### Queue Module
- Real-time queue calculation
- Queue position estimation
- Wait time calculation
- Queue rebuild on status changes
- WebSocket updates on queue changes

#### Analytics Module
- Daily statistics aggregation
- Appointment trend analysis
- Doctor performance metrics
- Support ticket tracking
- Revenue calculations (future)

#### Doctor Module
- Doctor registration and profile
- Specialty and qualification management
- Availability slots
- Performance metrics

#### Admin Module
- User management
- Doctor management
- System configuration
- Report generation

### 3. Database Layer

**Technology**: PostgreSQL 15+

**Key Tables**:
```sql
users              -- All users with role
appointments       -- Appointment records
doctors            -- Doctor profiles
doctor_slots       -- Available time slots
queue_snapshots    -- Queue history
support_tickets    -- Support requests
audit_logs         -- System audit trail
```

**Flyway Migrations**:
- V1__init.sql: Core schema
- V2__doctor_availability_slots.sql: Doctor availability
- V3__support_tickets.sql: Support tickets system

### 4. Cache Layer

**Technology**: Redis

**Use Cases**:
- Queue snapshot caching
- Session management
- Performance optimization
- Rate limiting

### 5. Communication Layer

**WebSocket (STOMP)**:
- Real-time queue updates
- Live appointment status changes
- Doctor delay notifications
- System alerts

## Data Flow Examples

### Appointment Booking Flow
```
Patient Input (DoctorID, DateTime)
    ↓
Frontend POST /api/appointments
    ↓
Backend AppointmentController
    ↓
AppointmentService.createAppointment()
    ↓
Database INSERT
    ↓
QueueService.rebuildQueue()
    ↓
Redis Cache UPDATE
    ↓
WebSocket broadcast to doctor
    ↓
Frontend receives update → UI refresh
```

### Start Consultation Flow
```
Doctor clicks "Start Visit"
    ↓
Frontend PATCH /api/appointments/{id}/status?status=IN_PROGRESS
    ↓
Backend AppointmentController
    ↓
AppointmentService.updateStatus()
    ↓
Database UPDATE appointment.status = IN_PROGRESS
    ↓
QueueService.recalculateQueue()
    ↓
Redis UPDATE queue snapshot
    ↓
WebSocket broadcast
    ↓
1. Patient queue UI updates
2. Other doctors' queues update
3. Admin dashboard updates
4. Frontend redirects to /appointments?status=IN_PROGRESS
```

### Queue Update Flow
```
Appointment Status Changes
    ↓
QueueService.onAppointmentStatusChanged()
    ↓
Rebuild queue for affected doctor
    ↓
Calculate wait times
    ↓
Update Redis cache
    ↓
Publish to /topic/queue/{doctorId}
    ↓
WebSocket delivers to subscribed clients
    ↓
Frontend:
  1. Patient dashboard: Queue position updates
  2. Queue card: Wait time updates
  3. Admin: Analytics refresh
```

## Security Architecture

### Authentication Flow
```
User Login (Email + Password)
    ↓
AuthService.authenticate()
    ↓
Password validation (bcrypt)
    ↓
Generate JWT token
    ↓
Return token to frontend
    ↓
Frontend stores in LocalStorage
    ↓
Subsequent requests include: Authorization: Bearer {token}
    ↓
JwtFilter validates token
    ↓
Extract user and role
    ↓
Check authorization for endpoint
```

### Authorization
- **@PreAuthorize** annotations on methods
- Role hierarchy: ADMIN > DOCTOR > PATIENT
- Resource-level checks (e.g., can only view own appointments)

## Performance Optimization

### Backend
- Database indexing on frequently queried fields
- JPA eager/lazy loading strategies
- Redis caching for queue data
- Connection pooling (HikariCP)
- Query optimization

### Frontend
- Code splitting with React.lazy()
- React Query cache management
- Image lazy loading
- CSS optimization with Tailwind
- Bundle analysis

### Network
- Nginx gzip compression
- CDN for static assets
- HTTP/2 support
- Browser caching headers

## Scalability Considerations

### Horizontal Scaling
- Stateless Spring Boot instances
- Load balancing via Nginx
- Centralized Redis cache
- PostgreSQL connection pooling

### Vertical Scaling
- Optimize JVM heap settings
- Database query optimization
- Reduce WebSocket connections
- Archive old data

### Future Optimizations
- Message queue (RabbitMQ/Kafka) for async operations
- GraphQL for flexible queries
- Microservices architecture
- Distributed caching layer

## Deployment Architecture

### Docker Compose (Development)
```
postgres:15
redis:7
mediq-backend (Spring Boot)
mediq-frontend (Node static serve)
nginx:latest
```

### Production Deployment
```
Docker Registry (ECR/DockerHub)
    ↓
Kubernetes Cluster
    ↓
PostgreSQL managed service (RDS)
Redis managed service (ElastiCache)
Spring Boot pods (auto-scaling)
React static hosting (S3/CloudFront)
Load Balancer (ALB/NLB)
```

## Monitoring & Logging

### Application Metrics
- Request response time
- Error rates
- Cache hit rate
- Queue calculation time
- WebSocket connection count

### Logging Strategy
- Structured logging (JSON format)
- Levels: ERROR, WARN, INFO, DEBUG
- Centralized log aggregation
- Audit trail for sensitive operations

### Health Checks
- `/actuator/health` - Application health
- `/actuator/metrics` - Performance metrics
- Database connectivity check
- Redis connectivity check

## Error Handling

### Frontend Error Handling
```typescript
try {
  const response = await api.call();
} catch (error) {
  if (error.response?.status === 401) {
    // Redirect to login
  } else if (error.response?.status === 403) {
    // Show permission denied
  } else {
    // Show generic error
  }
}
```

### Backend Error Handling
```java
@ExceptionHandler
public ResponseEntity<?> handleException(CustomException ex) {
  return ResponseEntity
    .status(ex.getStatus())
    .body(new ErrorResponse(ex.getMessage()));
}
```

## Integration Points

### External Services
- **Email Service**: SMTP for notifications
- **Payment Gateway**: For paid features (future)
- **SMS Provider**: For alerts (future)
- **Video Conference**: For remote consultations (future)

## API Gateway Pattern

Nginx acts as API Gateway:
- Reverse proxy to backend
- Route requests
- SSL/TLS termination
- Rate limiting
- Request/response transformation
