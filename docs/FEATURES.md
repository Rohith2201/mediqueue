# MediQueue Features Guide

## Overview

MediQueue is a comprehensive hospital queue and appointment management system with real-time updates, role-based dashboards, and intelligent wait-time estimation.

---

## Patient Features

### 1. Authentication
- **Register**: Create new account with email and password
- **Login**: Secure JWT-based authentication
- **Profile**: View and manage personal information

### 2. Appointment Booking
- **Browse Doctors**: View available doctors with specialties
- **Select Time Slot**: Real-time availability checking
- **Book Appointment**: Instant confirmation
- **Booking History**: View past and upcoming appointments

### 3. Live Queue Tracking
- **Real-time Position**: See your position in the queue
- **Estimated Wait Time**: Dynamic calculation based on:
  - Patients ahead in queue
  - Average consultation time
  - Doctor delays (if any)
- **Queue Updates**: Live WebSocket updates as queue progresses
- **Notifications**: Alert when approaching consultation time

---

## Doctor Features

### 1. Daily Dashboard
- **Welcome Header**: Personalized greeting with specialty
- **Key Metrics**:
  - 👨‍⚕️ Profile: Doctor name and specialty
  - 🔴 Active Now: Number of patients currently in consultation
  - ✓ Done Today: Completed appointments count
  - 📅 Scheduled: Total appointments for the day

### 2. Today's Performance Card
- **Completion Progress**: Visual progress bar showing completion percentage
- **Real-time Stats**: Updated as appointments complete
- **Performance Metrics**: Completion rate and appointment count

### 3. Next Appointment Card
- **Patient Information**: Patient name display
- **Scheduled Time**: Appointment time slot
- **Status Badge**: Shows appointment readiness status

### 4. Appointment Actions (Right-side Buttons)
- **Start Visit**: 
  - Marks appointment as IN_PROGRESS
  - Auto-redirects to Appointments page with filter
  - Starts consultation timer
  
- **Complete**: 
  - Marks appointment as COMPLETED
  - Removes card from dashboard
  - Updates metrics
  
- **No-show**: 
  - Marks appointment as NO_SHOW
  - Removes card from dashboard
  - Updates analytics

### 5. Daily Summary
- **Completed Card**: Shows completed appointments with progress bar
- **Remaining Card**: Shows pending appointments with progress bar
- **Visual Indicators**: Emojis and color coding for quick scanning

### 6. Appointment Management
- **Redirect to Appointments**: After clicking "Start", navigate to appointments page
- **Status Filtering**: Filter appointments by IN_PROGRESS status
- **Real-time Updates**: Live refresh every 10 seconds

---

## Admin Features

### 1. Analytics Dashboard
- **Key Metrics**:
  - Total Doctors: System-wide doctor count
  - Total Appointments: All appointments
  - Completion Rate: Percentage of completed appointments
  - Average Wait Time: System-wide average
  - Active Support Tickets: Open support requests

### 2. Visualizations
- **Appointment Status Distribution**: Pie chart showing BOOKED, IN_PROGRESS, COMPLETED statios
- **Doctor Consultation Times**: Bar chart of avg consultation time per doctor
- **Support Tickets by Priority**: Pie chart showing ticket priority breakdown
- **Appointment Trends**: 7-day line chart showing:
  - Total appointments per day (teal line)
  - Completed appointments per day (emerald line)
  - Trend analysis for capacity planning

### 3. Quick Stats
- **Critical Tickets**: High-priority support tickets count
- **No-Show Rate**: Percentage of missed appointments
- **Average Consultation**: Average consultation duration
- **Appointments per Doctor**: Workload distribution metric

### 4. Doctor Management
- View all doctors
- Doctor specialties and availability
- Doctor performance metrics

### 5. Support Ticket Management
- View open support tickets
- Categorize by priority (Low, Medium, High, Critical)
- Track ticket resolution

### 6. User Management
- View all users/patients
- Patient registration tracking
- User activity logs

---

## System Features

### 1. Real-time Updates
- **WebSocket Integration**: Live queue position updates
- **Auto-refresh**: 10-second automatic refresh for appointment data
- **Instant Notifications**: Real-time status changes

### 2. Queue Management
- **Smart Positioning**: Queue sorted by appointment slot time
- **Wait Time Calculation**: 
  ```
  EstimatedWait = (PatientsAhead × AvgConsultationTime) + DoctorDelay
  ```
- **Dynamic Recalculation**: Updates when appointments complete or doctor delay changes
- **Rebuild Queue**: Manual rebuild endpoint for sync issues

### 3. Security
- **JWT Authentication**: Secure token-based auth
- **Role-based Access**: PATIENT, DOCTOR, ADMIN roles
- **Authorization**: Endpoint-level role validation
- **Password Security**: Bcrypt hashing

### 4. Data Persistence
- **PostgreSQL Database**: Reliable data storage
- **Flyway Migrations**: Version-controlled schema changes
- **Redis Caching**: Performance optimization for queue data
- **Transaction Support**: ACID compliance

### 5. Email Notifications (Future)
- Appointment confirmations
- Reminder notifications
- Status update emails
- Support ticket updates

---

## UI/UX Enhancements

### 1. Professional Design
- **Gradient Backgrounds**: Modern visual hierarchy
- **Responsive Layout**: Works on desktop, tablet, mobile
- **Dark Mode Support**: Full dark mode implementation
- **Consistent Spacing**: 8px grid system

### 2. Accessibility
- **Semantic HTML**: Proper structure
- **Color Contrast**: WCAG AA compliant
- **Keyboard Navigation**: Full keyboard support
- **ARIA Labels**: Screen reader friendly

### 3. Performance
- **Code Splitting**: Lazy-loaded pages
- **React Query Caching**: Efficient data fetching
- **Image Optimization**: Compressed assets
- **Bundle Size**: Optimized frontend bundle

---

## Workflow Examples

### Patient Booking Workflow
1. Register/Login
2. Browse available doctors
3. Select time slot
4. Confirm booking
5. Join live queue
6. Track position and wait time
7. Get notified when it's their turn

### Doctor Consultation Workflow
1. Login to dashboard
2. View daily appointments
3. Click "Start Visit" on next appointment
4. Redirect to appointments page with IN_PROGRESS filter
5. Conduct consultation
6. Click "Complete" when done
7. Card disappears, metrics update
8. Next appointment appears automatically

### Admin Monitoring Workflow
1. Login to admin dashboard
2. View key metrics
3. Analyze trends with charts
4. Monitor support tickets
5. Check doctor workload distribution
6. Make operational decisions based on data

---

## Technical Highlights

- **Backend**: Spring Boot with REST API and WebSocket support
- **Frontend**: React with TypeScript for type safety
- **Real-time**: STOMP over WebSocket for live updates
- **Charts**: Recharts library for data visualization
- **Styling**: Tailwind CSS for rapid UI development
- **State Management**: React Query for server state
- **Database**: PostgreSQL with Flyway migrations
- **Caching**: Redis for performance
- **API Docs**: Swagger/OpenAPI for API reference
