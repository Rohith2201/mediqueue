# MediQueue Development Guide

## Project Setup

### Prerequisites

- **Java 21+** - [Download JDK 21](https://www.oracle.com/java/technologies/downloads/#java21)
- **Maven 3.9+** - [Download Maven](https://maven.apache.org/download.cgi)
- **Node 22+** - [Download Node.js](https://nodejs.org/)
- **Docker & Docker Compose** - [Download Docker Desktop](https://www.docker.com/products/docker-desktop)
- **PostgreSQL 15+** (Optional - provided in Docker)
- **Redis** (Optional - provided in Docker)
- **Git** - [Download Git](https://git-scm.com/)

### IDE Recommendations

- **Backend**: IntelliJ IDEA Community/Ultimate
- **Frontend**: Visual Studio Code
- **Database**: DBeaver or pgAdmin4

---

## Local Development Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd mediq
```

### 2. Environment Configuration

#### Backend Configuration (`backend/.env`)

```env
# Database
DB_URL=jdbc:postgresql://localhost:5432/mediq
DB_USER=postgres
DB_PASS=postgres

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secret-key-here-minimum-32-characters
JWT_EXPIRATION_MS=86400000

# Email (Optional)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your-email@gmail.com
MAIL_PASS=your-app-password
MAIL_FROM=noreply@mediq.com

# Server
PORT=8080
```

#### Frontend Configuration (`frontend/.env`)

```env
VITE_API_URL=http://localhost:8080
```

### 3. Start with Docker Compose (Recommended)

```bash
docker compose up --build
```

This will start:
- PostgreSQL database (port 5432)
- Redis cache (port 6379)
- Spring Boot backend (port 8080)
- React frontend (port 5173)
- Nginx reverse proxy (port 80)

Access the app:
- **Frontend**: `http://localhost`
- **Backend API**: `http://localhost:8080`
- **Swagger UI**: `http://localhost:8080/swagger-ui/index.html`
- **Frontend Dev**: `http://localhost:5173` (if running separately)

### 4. Manual Setup (Without Docker)

#### Backend

```bash
cd backend

# Install dependencies
mvn clean install

# Run database migrations
mvn flyway:migrate

# Start the server
mvn spring-boot:run
```

Server runs on `http://localhost:8080`

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on `http://localhost:5173`

---

## Backend Development

### Project Structure

```
backend/
├── src/main/java/com/mediqueue/
│   ├── MediQueueApplication.java    # Entry point
│   ├── admin/                        # Admin management
│   ├── analytics/                    # Analytics service
│   ├── appointment/                  # Appointment management
│   ├── auth/                         # Authentication & JWT
│   ├── common/                       # Common utilities
│   ├── config/                       # Configuration
│   ├── core/                         # Core business logic
│   ├── doctor/                       # Doctor management
│   ├── notification/                 # Email notifications
│   ├── patient/                      # Patient management
│   ├── queue/                        # Queue management
│   └── support/                      # Support tickets
├── src/main/resources/
│   ├── application.yml               # Application config
│   ├── db/migration/                 # Flyway migrations
│   │   ├── V1__init.sql              # Initial schema
│   │   ├── V2__doctor_availability_slots.sql
│   │   └── V3__support_tickets.sql
│   └── static/                       # Static resources
├── pom.xml                           # Maven configuration
└── Dockerfile
```

### Key Technologies

- **Spring Boot 3.x**: REST framework
- **Spring Security**: Authentication & authorization
- **Spring Data JPA**: Database access
- **Spring WebSocket**: Real-time updates
- **PostgreSQL**: Primary database
- **Redis**: Caching layer
- **Flyway**: Database migrations
- **Swagger/OpenAPI**: API documentation
- **JUnit 5**: Testing framework

### Running Tests

```bash
# Run all tests
mvn test

# Run specific test class
mvn test -Dtest=AppointmentServiceTest

# Run with coverage
mvn clean test jacoco:report
```

### Build

```bash
# Development build
mvn clean compile

# Production build (JAR)
mvn clean package -DskipTests
```

### Hot Reload

For local development, Spring Boot will auto-reload when you modify Java files.

---

## Frontend Development

### Project Structure

```
frontend/
├── src/
│   ├── main.tsx                      # Entry point
│   ├── App.tsx                       # Root component
│   ├── index.css                     # Global styles
│   ├── app/
│   │   └── AppRouter.tsx             # Route definitions
│   ├── components/
│   │   ├── AppShell.tsx              # Layout wrapper
│   │   ├── ProtectedRoute.tsx        # Route protection
│   │   ├── QueueCard.tsx             # Queue display
│   │   └── ui/                       # shadcn/ui components
│   ├── hooks/
│   │   └── useQueueLive.ts           # Custom hooks
│   ├── lib/
│   │   ├── api.ts                    # API client
│   │   ├── queryClient.ts            # React Query setup
│   │   ├── storage.ts                # Local storage
│   │   ├── theme.ts                  # Theme setup
│   │   └── utils.ts                  # Utilities
│   ├── pages/                        # Page components
│   │   ├── AdminAnalyticsPage.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── DoctorDashboard.tsx
│   │   ├── DoctorApprovalPage.tsx
│   │   ├── PatientBookingPage.tsx
│   │   ├── PatientDashboard.tsx
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   └── ...
│   └── types/
│       └── index.ts                  # TypeScript types
├── vite.config.ts                    # Vite configuration
├── tsconfig.json                     # TypeScript config
├── tailwind.config.js                # Tailwind CSS config
├── package.json
└── Dockerfile
```

### Key Technologies

- **React 18**: UI framework
- **TypeScript**: Type-safe JavaScript
- **Vite**: Fast build tool
- **React Router v6**: Client-side routing
- **React Query**: Server state management
- **Tailwind CSS**: Utility-first CSS
- **Recharts**: Data visualization
- **shadcn/ui**: Component library
- **Axios**: HTTP client

### Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Type check
npm run type-check
```

### Adding New Pages

1. Create component in `src/pages/`
2. Add route in `src/app/AppRouter.tsx`
3. Import in App.tsx if needed
4. Add navigation link if required

### API Integration

All API calls use the `api` client from `src/lib/api.ts`:

```typescript
import { api } from '../lib/api';

// GET request
const data = await api.get<Type>('/endpoint');

// POST request
const response = await api.post('/endpoint', payload);

// PATCH request
const updated = await api.patch('/endpoint', payload);

// DELETE request
await api.delete('/endpoint');
```

### Using React Query

```typescript
import { useQuery, useMutation } from '@tanstack/react-query';

// Fetch data
const { data, isLoading, error } = useQuery({
  queryKey: ['unique-key'],
  queryFn: () => api.get('/endpoint'),
});

// Mutate data
const mutation = useMutation({
  mutationFn: (payload) => api.post('/endpoint', payload),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['key'] }),
});
```

### Styling Guidelines

- Use Tailwind CSS classes
- Dark mode: Add `dark:` prefix
- Responsive: Mobile-first approach
- Colors: Use CSS variables from theme
- Components: Use shadcn/ui when available

---

## Database

### Migrations

Migrations are located in `backend/src/main/resources/db/migration/`

#### Current Schema

- **V1__init.sql**: Core tables (users, doctors, appointments, queue)
- **V2__doctor_availability_slots.sql**: Doctor availability management
- **V3__support_tickets.sql**: Support ticket system

### Adding New Migrations

1. Create file: `V{next_version}__description.sql`
2. Write SQL statements
3. Flyway automatically runs on startup

### Database Access

#### Using DBeaver
1. Create new connection
2. Host: localhost
3. Port: 5432
4. Database: mediq
5. User: postgres
6. Password: postgres

#### Using pgAdmin4
- Access: `http://localhost:5050` (if using Docker)
- Default credentials: admin@admin.com / admin

---

## API Development

### Adding New Endpoint

1. Create repository (if needed):
   ```java
   public interface UserRepository extends JpaRepository<User, Long> {
       Optional<User> findByEmail(String email);
   }
   ```

2. Create service:
   ```java
   @Service
   public class UserService {
       public User getUser(Long id) { ... }
   }
   ```

3. Create controller:
   ```java
   @RestController
   @RequestMapping("/api/users")
   public class UserController {
       @GetMapping("/{id}")
       public User getUser(@PathVariable Long id) { ... }
   }
   ```

4. Document with Swagger:
   ```java
   @GetMapping("/{id}")
   @Operation(summary = "Get user by ID")
   public User getUser(@PathVariable Long id) { ... }
   ```

### WebSocket Integration

For real-time updates:

```java
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    // Configuration
}
```

Send updates:
```java
simpMessagingTemplate.convertAndSend(
    "/topic/queue/" + doctorId, 
    queueSnapshot
);
```

---

## Testing

### Backend Tests

```bash
# Run all tests
mvn test

# Run with coverage
mvn clean test jacoco:report
```

### Frontend Tests

```bash
# Run tests (when configured)
npm test

# Run with coverage
npm test -- --coverage
```

### Manual Testing

Use **Postman** or **Insomnia** for API testing:
- Import Swagger: `http://localhost:8080/v3/api-docs`
- Set up authentication
- Test endpoints

---

## Debugging

### Backend Debugging

1. **IDE Breakpoints**: Set in IntelliJ and debug run
2. **Application Logs**: Check `target/` directory
3. **Console Output**: View in terminal

### Frontend Debugging

1. **Browser DevTools**: F12 / Right-click → Inspect
2. **VS Code Debugger**: Install Debugger for Chrome extension
3. **Console Logs**: Use `console.log()` for debugging
4. **React DevTools**: Browser extension for component inspection

---

## Git Workflow

### Branch Strategy

- `main`: Production-ready code
- `develop`: Integration branch
- `feature/*`: New features
- `bugfix/*`: Bug fixes
- `release/*`: Release preparation

### Commit Messages

```
feat: Add doctor dashboard redirect
fix: Fix queue calculation error
docs: Update API documentation
style: Format code
refactor: Extract component
test: Add unit tests
chore: Update dependencies
```

---

## Performance Optimization

### Backend
- Database indexing on frequently queried fields
- Redis caching for queue data
- Connection pooling configuration
- Query optimization with JOIN and SELECT

### Frontend
- Code splitting with React lazy()
- Image optimization
- Bundle analysis with Vite
- React Query deduplication

---

## Troubleshooting

### Common Issues

#### Backend won't start
```bash
# Check if port 8080 is in use
lsof -i :8080

# Check Java version
java -version

# Run with debug output
mvn spring-boot:run -X
```

#### Frontend build error
```bash
# Clear node modules
rm -rf node_modules
npm install

# Clear Vite cache
rm -rf .vite
npm run dev
```

#### Database connection error
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Verify credentials in application.yml
# Check database exists: mediq
```

#### WebSocket connection fails
- Check Nginx proxy configuration
- Verify WebSocket protocol support
- Check browser console for errors

---

## Resources

- [Spring Boot Docs](https://spring.io/projects/spring-boot)
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [React Query Docs](https://tanstack.com/query/latest)
- [Vite Docs](https://vitejs.dev/)
