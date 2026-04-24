# MediQueue - Smart Hospital Queue & Appointment System

MediQueue is a production-ready full-stack platform for clinics and hospitals to manage appointments, live queue flow, and role-based operational dashboards.

## 📋 Documentation

- **[Features Guide](docs/FEATURES.md)** - Detailed feature overview for all roles
- **[User Guide](docs/USER_GUIDE.md)** - Step-by-step guide for patients, doctors, and admins
- **[Development Guide](docs/DEVELOPMENT.md)** - Setup and development instructions
- **[API Documentation](docs/API.md)** - API endpoints and integration

## Stack

- **Backend** : Java 21, Spring Boot 3, Spring Security (JWT), PostgreSQL, Redis, WebSocket (STOMP), Flyway, Swagger/OpenAPI
- **Frontend** : React + TypeScript + Vite + Tailwind CSS + React Query + Recharts
- **DevOps** : Docker, Docker Compose, Nginx reverse proxy, GitHub Actions CI/CD

## 🎯 Key Features

### Patient Features
- ✅ Register and login with secure JWT authentication
- ✅ Browse and book appointments with available doctors
- ✅ Real-time queue tracking with live position updates
- ✅ Dynamic wait time estimation
- ✅ Appointment history and management

### Doctor Features
- ✅ Professional dashboard with daily metrics
- ✅ Next appointment card with patient details
- ✅ Quick action buttons (Start Visit, Complete, No-show)
- ✅ Today's performance tracking with completion progress
- ✅ Auto-redirect to appointments on consultation start
- ✅ Real-time appointment updates

### Admin Features
- ✅ Comprehensive analytics dashboard
- ✅ 7-day appointment trends visualization
- ✅ Doctor performance metrics
- ✅ Support ticket management
- ✅ User and patient management
- ✅ System health monitoring

## 🏗️ Roles and Capabilities

### Patient
- Register/Login
- Book appointments
- View live queue position
- View dynamic waiting estimate
- View appointment history

### Doctor
- View daily appointments
- Start/complete consultation
- Mark no-show
- Update delay to auto-adjust queue
- **NEW**: Auto-redirect to appointments on consultation start with status filter

### Admin
- Manage doctors
- Manage users/patients
- View comprehensive analytics
- Track support tickets
- Monitor system health

## 📁 Monorepo Structure

```
mediq/
├── backend/                    # Spring Boot REST API
├── frontend/                   # React dashboard app
├── nginx/                      # Reverse proxy config
├── docs/                       # Documentation
│   ├── FEATURES.md            # Feature details
│   ├── USER_GUIDE.md          # User instructions
│   ├── DEVELOPMENT.md         # Dev setup guide
│   └── API.md                 # API reference
├── docker-compose.yml         # Multi-container setup
└── README.md                  # This file
```

## 🚀 Quick Start

### Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone <repository-url>
cd mediq

# Start all services
docker compose up --build
```

**Access points**:
- 🌐 Frontend: `http://localhost`
- 🔌 Backend API: `http://localhost:8080`
- 📚 Swagger UI: `http://localhost:8080/swagger-ui/index.html`
- 💻 Dev Frontend: `http://localhost:5173`

### Manual Setup

#### Backend
```bash
cd backend
mvn clean spring-boot:run
```
Runs on `http://localhost:8080`

#### Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`

## 📚 Documentation

See [Development Guide](docs/DEVELOPMENT.md) for:
- Detailed environment setup
- Backend development
- Frontend development
- Database management
- Testing guidelines
- Troubleshooting

## 🔧 Configuration

### Backend Environment Variables

```env
# Database
DB_URL=jdbc:postgresql://localhost:5432/mediq
DB_USER=postgres
DB_PASS=postgres

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT Authentication
JWT_SECRET=your-secret-key-here
JWT_EXPIRATION_MS=86400000

# Email (Optional)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your-email@gmail.com
MAIL_PASS=your-app-password

# Server
PORT=8080
```

### Frontend Environment Variables

```env
VITE_API_URL=http://localhost:8080
```

## 📊 Queue Management Algorithm

For each doctor and date, the system calculates:

**Queue Position**
- Sorted by appointment time slot
- Recalculated when appointments complete or status changes

**Estimated Wait Time**
```
estimatedWaitMinutes = (patientsAhead × avgConsultationMinutes) + doctorDelayMinutes
```

**Real-time Updates**
- Sent via WebSocket when queue changes
- Clients receive updates without polling
- Updates every 10 seconds for daily appointments

## 🔐 Security Features

- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ Password hashing with bcrypt
- ✅ HTTPS/TLS support
- ✅ CORS protection
- ✅ SQL injection prevention
- ✅ CSRF tokens

## 📈 Performance Optimizations

### Backend
- Database connection pooling
- Redis caching for queue data
- Query optimization with indexes
- N+1 query prevention with JPA

### Frontend
- Code splitting and lazy loading
- React Query deduplication
- Image optimization
- Bundle size optimization
- CSS-in-JS with Tailwind

## 🧪 Testing

### Backend
```bash
mvn test                    # Run all tests
mvn test -Dtest=ClassName  # Run specific test
mvn clean test jacoco:report # With coverage
```

### Frontend
```bash
npm test                     # Run tests
npm test -- --coverage       # With coverage
```

## 🚢 Deployment

### Docker Image Build
```bash
docker build -t mediq-backend backend/
docker build -t mediq-frontend frontend/
```

### Docker Compose Production
```bash
docker compose -f docker-compose.prod.yml up -d
```

### Kubernetes (Optional)
See deployment manifests in `.k8s/` directory

## 📱 Browser Support

| Browser | Version |
|---------|---------|
| Chrome  | 90+     |
| Firefox | 88+     |
| Safari  | 14+     |
| Edge    | 90+     |

## 📝 API Overview

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with credentials

### Appointments
- `POST /api/appointments` - Create appointment
- `GET /api/appointments/history` - Get patient appointments
- `GET /api/appointments/doctor/{doctorId}/daily` - Get daily appointments
- `PATCH /api/appointments/{appointmentId}/status` - Update appointment status

### Queue
- `GET /api/queue/{doctorId}` - Get current queue
- `POST /api/queue/{doctorId}/rebuild` - Rebuild queue

### Analytics
- `GET /api/analytics/daily` - Daily statistics
- `GET /api/doctors` - List doctors
- `GET /api/admin/users` - List users (admin only)

See [API Documentation](docs/API.md) for complete list.

## 🐛 Known Issues & Workarounds

### Issue: WebSocket connection timeout
**Solution**: Check Nginx proxy configuration allows WebSocket upgrades

### Issue: Queue position not updating
**Solution**: Clear browser cache and refresh, or rebuild queue via admin

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📋 Commit Message Format

```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Format code
refactor: Refactor code
test: Add tests
chore: Update dependencies
```

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 👥 Support

- **Email**: support@mediq.com
- **Documentation**: [User Guide](docs/USER_GUIDE.md)
- **API Docs**: http://localhost:8080/swagger-ui/index.html
- **Issues**: GitHub Issues

## 🗺️ Roadmap

- [ ] Email notifications and reminders
- [ ] SMS alerts for queue updates
- [ ] Mobile app (iOS/Android)
- [ ] Advanced scheduling with recurring appointments
- [ ] Video consultation integration
- [ ] Patient feedback and ratings
- [ ] AI-powered appointment scheduling
- [ ] Multi-language support

## 🙏 Acknowledgments

- Spring Boot team for excellent framework
- React community for modern UI patterns
- Tailwind CSS for utility-first styling
- Our team for building this amazing system
- `/api/appointments/*`
- `/api/queue/*`
- `/api/admin/*`
- `/api/analytics/*`

See [docs/API.md](docs/API.md) for endpoint details.

## Monitoring and Logging

- Spring Boot Actuator enabled
- Prometheus endpoint: `/actuator/prometheus`
- App logs configured in `backend/src/main/resources/application.yml`

## CI/CD

GitHub Actions pipeline:
1. Build and test backend + frontend
2. Build Docker images
3. Deploy stage placeholder for AWS EC2

Workflow file: `.github/workflows/ci-cd.yml`

## Notes

- Email notification uses SMTP through Spring Mail (`NotificationService`).
- Seed data creates a default admin and sample doctor.
- Queue cache is persisted in Redis and rebuilt on critical updates.
