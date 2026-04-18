# MediQueue Frontend

Modern React + TypeScript dashboard application for the MediQueue hospital management system.

## 🚀 Quick Start

### Prerequisites
- Node.js 22+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Access at `http://localhost:5173`

### Build

```bash
npm run build
```

Generates optimized production build in `dist/` directory.

### Preview

```bash
npm run preview
```

## 📚 Technology Stack

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite (fast build and HMR)
- **Styling**: Tailwind CSS + CSS Modules
- **State Management**: React Query (TanStack Query)
- **Routing**: React Router v6
- **HTTP Client**: Axios with interceptors
- **UI Components**: shadcn/ui (Radix UI + Tailwind)
- **Charts**: Recharts for data visualization
- **Form Handling**: React Hook Form (future)
- **Linting**: ESLint + TypeScript

## 📁 Project Structure

```
src/
├── main.tsx                 # Application entry point
├── App.tsx                  # Root component
├── index.css               # Global styles
├── app/
│   └── AppRouter.tsx       # Route configuration
├── components/
│   ├── AppShell.tsx        # Main layout wrapper
│   ├── ProtectedRoute.tsx  # Private route guard
│   ├── QueueCard.tsx       # Queue display component
│   └── ui/                 # shadcn/ui components
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── progress.tsx
│       ├── separator.tsx
│       ├── switch.tsx
│       ├── tabs.tsx
│       └── DashboardPrimitives.tsx
├── hooks/
│   ├── useAuth.ts          # Authentication hook
│   ├── useQueueLive.ts     # Live queue updates
│   └── ...other hooks
├── lib/
│   ├── api.ts              # Axios client with interceptors
│   ├── queryClient.ts      # React Query setup
│   ├── storage.ts          # LocalStorage utilities
│   ├── theme.ts            # Theme configuration
│   ├── utils.ts            # Helper functions
│   └── constants.ts        # Global constants
├── pages/
│   ├── AdminAnalyticsPage.tsx    # Admin analytics dashboard
│   ├── AdminDashboard.tsx         # Admin home
│   ├── DoctorApprovalPage.tsx     # Doctor approval/onboarding
│   ├── DoctorAvailabilityPage.tsx # Doctor scheduling
│   ├── DoctorDailyAppointmentsPage.tsx # Detailed appointments
│   ├── DoctorDashboard.tsx         # Doctor home
│   ├── DoctorLiveQueuePage.tsx     # Doctor queue view
│   ├── DoctorManagementPage.tsx    # Admin doctor management
│   ├── DoctorProfilePage.tsx       # Doctor profile edit
│   ├── HomePage.tsx                # Landing page
│   ├── LoginPage.tsx               # Login form
│   ├── PatientBookingPage.tsx      # Appointment booking
│   ├── PatientDashboard.tsx        # Patient home
│   ├── RegisterPage.tsx            # Registration form
│   └── SupportPage.tsx             # Support tickets
├── types/
│   └── index.ts            # TypeScript interfaces and types
└── assets/
    └── icons/              # SVG icons
```

## 🔐 Authentication

Authentication uses JWT tokens stored in LocalStorage:

```typescript
// Login
const { token } = await api.post('/auth/login', credentials);
localStorage.setItem('auth_token', token);

// Automatic request headers
// All requests include: Authorization: Bearer <token>

// Logout
localStorage.removeItem('auth_token');
```

## 🔄 Data Fetching with React Query

```typescript
// Simple query
const { data, isLoading, error } = useQuery({
  queryKey: ['doctors'],
  queryFn: () => api.get('/api/doctors'),
});

// Mutation
const mutation = useMutation({
  mutationFn: (data) => api.post('/api/appointments', data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['appointments'] });
  },
});

mutation.mutate({ doctorId: 1, date: '2024-01-15' });
```

## 🎨 Styling with Tailwind CSS

All components use Tailwind CSS utilities:

```tsx
<div className="flex items-center justify-center p-4 dark:bg-slate-900">
  <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
    Click me
  </button>
</div>
```

### Dark Mode
- Enabled globally
- Use `dark:` prefix for dark mode styles
- Theme toggle in user menu

## 📊 Charts with Recharts

```typescript
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

<LineChart data={data} width={600} height={300}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="date" />
  <YAxis />
  <Line type="monotone" dataKey="appointments" stroke="#0ea5e9" />
</LineChart>
```

## 🛣️ Routing

All routes defined in `src/app/AppRouter.tsx`:

```typescript
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/login" element={<LoginPage />} />
  <Route path="/register" element={<RegisterPage />} />
  
  {/* Protected Routes */}
  <Route element={<ProtectedRoute requiredRole="PATIENT" />}>
    <Route path="/dashboard" element={<PatientDashboard />} />
  </Route>
</Routes>
```

## 🔌 API Integration

Axios client with automatic token injection:

```typescript
// src/lib/api.ts
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Auto-add auth token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

Usage:
```typescript
// GET
const data = await api.get('/api/doctors');

// POST
const response = await api.post('/api/appointments', appointmentData);

// PATCH
const updated = await api.patch('/api/appointments/123/status', { status: 'COMPLETED' });

// DELETE
await api.delete('/api/doctors/123');
```

## 🔄 Real-time Updates

### WebSocket Connection
```typescript
// Connect to WebSocket for queue updates
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';

const socket = new SockJS('/api/ws');
const stompClient = Stomp.over(socket);

stompClient.connect({}, () => {
  // Subscribe to queue updates
  stompClient.subscribe(
    `/topic/queue/${doctorId}`,
    (message) => {
      const queue = JSON.parse(message.body);
      // Update UI with new queue data
    }
  );
});
```

## 🎯 Component Examples

### Page Component
```typescript
export function DoctorDashboard() {
  const { data: doctor } = useQuery({
    queryKey: ['doctor-me'],
    queryFn: () => api.get('/api/doctors/me'),
  });

  return (
    <div className="space-y-8">
      <h1>Welcome back, Dr. {doctor?.name}</h1>
      {/* More content */}
    </div>
  );
}
```

### Reusable Component
```typescript
interface MetricCardProps {
  title: string;
  value: number;
  icon: ReactNode;
}

export function MetricCard({ title, value, icon }: MetricCardProps) {
  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between">
          <span>{title}</span>
          <span className="text-2xl font-bold">{value}</span>
        </div>
        {icon}
      </CardContent>
    </Card>
  );
}
```

## 🧪 Testing

```bash
npm test                    # Run tests
npm test -- --coverage      # With coverage
```

## 🚀 Building & Deployment

### Development Build
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

Creates optimized bundle in `dist/`

### Environment Variables

Create `.env` file:
```env
VITE_API_URL=http://localhost:8080
VITE_WS_URL=ws://localhost:8080
```

### Docker Build

```bash
docker build -t mediq-frontend .
docker run -p 3000:80 mediq-frontend
```

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Use Tailwind responsive prefixes: `md:grid-cols-2`

## 🎨 Theming

### Color Scheme
- Primary: Blue (600)
- Secondary: Slate (700)
- Success: Emerald (600)
- Warning: Amber (600)
- Error: Red (600)

### Dark Mode
Add `dark:` prefix to classes:
```tsx
<div className="bg-white dark:bg-slate-900 text-black dark:text-white">
  Content
</div>
```

## 🔍 Debugging

### Browser DevTools
1. Press F12 to open DevTools
2. Network tab: Monitor API calls
3. Console tab: Check for errors
4. Application tab: View LocalStorage

### React DevTools Extension
- Inspect component hierarchy
- View component state and props
- Profile performance

### VS Code Debugging
Install "Debugger for Chrome" extension and use `.vscode/launch.json`

## 📦 Dependencies

- **react**: 18.3.1
- **react-router-dom**: 6.x (routing)
- **axios**: 1.x (HTTP client)
- **@tanstack/react-query**: 5.x (data fetching)
- **tailwindcss**: 3.x (styling)
- **recharts**: 2.x (charts)
- **radix-ui**: Components (via shadcn/ui)

## 📝 Code Style

### TypeScript
- Strict mode enabled
- Always use types for function parameters
- Export interfaces from `types/index.ts`

### React
- Functional components only
- Use React hooks
- Props interface named `ComponentNameProps`
- Memoize expensive components

### Styling
- Use Tailwind classes
- Dark mode support required
- Mobile-responsive required
- Consistent spacing (8px grid)

## 🐛 Troubleshooting

### Issue: Hot module reload not working
**Solution**: Restart dev server

### Issue: API calls failing
**Solution**: Check `VITE_API_URL` in `.env`

### Issue: Styles not applying
**Solution**: Restart dev server or clear Vite cache

### Issue: TypeScript errors
**Solution**: Run `npm run type-check` to validate

## 📚 Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Vite Guide](https://vitejs.dev/guide/)
- [React Query Docs](https://tanstack.com/query/latest)
- [React Router Docs](https://reactrouter.com/)

## 🤝 Contributing

1. Create feature branch
2. Make changes with meaningful commits
3. Follow code style guidelines
4. Test changes locally
5. Submit pull request

## 📄 License

MIT License - see LICENSE file
