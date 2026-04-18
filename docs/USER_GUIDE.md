# MediQueue User Guide

## Getting Started

Welcome to MediQueue! This guide will help you navigate and use the system based on your role.

---

## For Patients

### Registration & Login

#### Create an Account
1. Click **"Register"** on the login page
2. Enter your full name
3. Provide your email address
4. Create a strong password
5. Click **"Sign Up"**
6. You'll be redirected to login

#### Login to Your Account
1. Enter your registered email
2. Enter your password
3. Click **"Login"**
4. You'll be taken to your Patient Dashboard

### Booking an Appointment

1. **Navigate to Booking Page**
   - Click **"Book Appointment"** from the dashboard
   - Or use the main menu

2. **Select a Doctor**
   - Browse available doctors by specialty
   - View doctor information and ratings
   - Click on a doctor to see their availability

3. **Choose Time Slot**
   - See available time slots for selected dates
   - Green slots = Available
   - Red slots = Booked
   - Select your preferred time

4. **Confirm Booking**
   - Review appointment details
   - Click **"Confirm Booking"**
   - You'll receive a confirmation message

### Tracking Your Queue

1. **View Live Queue Position**
   - Go to **"Patient Dashboard"**
   - Your queue card shows:
     - Your current position
     - Number of patients ahead
     - Your appointment status

2. **See Estimated Wait Time**
   - Wait time updates in real-time
   - Based on:
     - Patients ahead in queue
     - Average consultation time
     - Any doctor delays
   - Updates every 10 seconds

3. **Get Notifications**
   - You'll be notified when:
     - Your appointment is about to start
     - Doctor is ready to see you
     - Your appointment is completed

### Appointment History

1. Go to **"My Appointments"**
2. View all your past appointments
3. See appointment details:
   - Doctor name
   - Date and time
   - Duration
   - Status (completed, cancelled, no-show)

### Managing Your Profile

1. Click your **name/avatar** in top-right corner
2. Select **"Profile"**
3. Edit your information:
   - Full name
   - Email address
   - Phone number (optional)
   - Address (optional)
4. Click **"Save Changes"**

---

## For Doctors

### Login & Dashboard Access

1. **Login with your credentials**
   - Email: Your clinic-provided email
   - Password: Your clinic-provided password

2. **You'll see the Doctor Dashboard** with:
   - Welcome greeting
   - Today's key metrics
   - Next appointment card
   - Daily performance tracker
   - Daily summary

### Understanding Your Dashboard

#### Key Metrics (Top Row)
- **👨‍⚕️ Your Profile**: Your name and specialty
- **🔴 Active Now**: How many patients are currently in consultation
- **✓ Done Today**: Appointments you've completed today
- **📅 Scheduled**: Total appointments for today

#### Today's Performance Card
Shows your progress through the day:
- **Completion Progress**: Percentage of appointments completed
- **Completion Bar**: Visual representation of your progress
- **Status**: Number of completed vs. remaining appointments

#### Next Appointment Card
Shows your next waiting patient:
- **Patient Name**: Who you're seeing next
- **Scheduled Time**: Appointment time slot
- **Status**: Whether they're waiting
- **Action Buttons** (Right side):
  - **Start**: Begin consultation
  - **Complete**: Finish appointment
  - **No-show**: Mark patient as absent

#### Daily Summary
Shows your day overview:
- **✓ Completed**: Completed appointments with progress bar
- **⏳ Remaining**: Pending appointments with progress bar

### Managing Appointments

#### Starting a Consultation

1. Click **"Start"** button on the Next Appointment card
2. This:
   - Marks appointment as IN_PROGRESS
   - Removes the card from dashboard
   - Redirects to Appointments page with active appointments filter
   - Updates your metrics
3. Conduct your consultation
4. When done, click **"Complete"**

#### Completing an Appointment

1. After finishing consultation, click **"Complete"**
2. The appointment card disappears
3. Next appointment appears automatically
4. Your metrics update in real-time

#### Marking No-Show

If a patient doesn't arrive:

1. Click **"No-show"** button
2. Patient won't be charged for missed appointment
3. Appointment is marked as cancelled
4. Your workload updates

### Viewing All Appointments

1. Click **"Appointments"** in navigation
2. You'll see:
   - Filtered appointments (can filter by status)
   - Patient names and times
   - Current status of each
   - Ability to update status

### Updating Doctor Delay

If you're running late:

1. Go to **"Doctor Settings"** or similar option
2. Enter delay time in minutes
3. Click **"Apply Delay"**
4. This automatically updates:
   - Patient wait time estimates
   - Queue position calculations
   - All waiting patients' screens update in real-time

### Support & Help

- Click **"Help"** for FAQs
- Click **"Support"** to contact clinic administration
- Use **"Settings"** to change password

---

## For Admin

### Admin Dashboard Overview

The Admin Dashboard shows comprehensive analytics:

#### Key Metrics (Top Row)
1. **Total Doctors**: Number of doctors in system
2. **Total Appointments**: All appointments (all statuses)
3. **Completion Rate**: Percentage of completed vs. total
4. **Avg Wait Time**: System-wide average wait time
5. **Active Support Tickets**: Open support requests

#### Main Charts

**Appointment Status Distribution** (Pie Chart)
- BOOKED: Waiting to start
- IN_PROGRESS: Currently being consulted
- COMPLETED: Finished appointments
- NO_SHOW: Missed appointments

**Doctor Consultation Times** (Bar Chart)
- Shows average consultation time per doctor
- Helps identify workload distribution
- Compare doctor efficiency

**Support Tickets by Priority** (Pie Chart)
- Low: General inquiries
- Medium: Non-urgent issues
- High: Important concerns
- Critical: Urgent matters

**Appointment Trends** (7-Day Line Chart)
- **Teal Line**: Total appointments per day
- **Emerald Line**: Completed appointments per day
- Helps forecast capacity needs
- Identify peak days

#### Quick Stats Cards
- **Critical Tickets**: How many high-priority issues exist
- **No-Show Rate**: Percentage of missed appointments
- **Avg Consultation**: Average time per consultation
- **Appointments/Doctor**: Workload per doctor

### Doctor Management

1. Click **"Doctor Management"**
2. View all registered doctors:
   - Name
   - Specialty
   - Status (Active/Inactive)
   - Performance metrics

3. **Add New Doctor**:
   - Click **"Add Doctor"**
   - Enter details:
     - Full name
     - Email
     - Specialty
     - Qualifications (optional)
   - Click **"Create"**

4. **Edit Doctor**:
   - Click on doctor name
   - Modify information
   - Update specialty or availability
   - Click **"Save"**

5. **Deactivate Doctor**:
   - Click **"Actions"** → **"Deactivate"**
   - Doctor won't appear for new bookings

### Patient & User Management

1. Click **"User Management"**
2. View all registered patients
3. Statistics:
   - Total patients
   - New patients this month
   - Active vs. inactive users
4. Search and filter patients
5. View patient appointment history

### Support Tickets

1. Click **"Support Tickets"**
2. See all open support requests
3. Filter by priority:
   - Critical
   - High
   - Medium
   - Low
4. Click ticket to view details
5. Add response or notes
6. Mark as resolved

### System Settings

1. Click **"Settings"** (gear icon)
2. Configure:
   - **General**: System name, timezone, language
   - **Email**: SMTP settings for notifications
   - **Queue**: Average consultation time, refresh rate
   - **Backup**: Database backup settings
   - **Users**: Admin user management

### Reports & Export

1. Go to **"Reports"**
2. Choose report type:
   - **Daily Report**: Today's appointments
   - **Monthly Report**: Monthly statistics
   - **Doctor Performance**: Individual doctor metrics
   - **Patient Activity**: Patient usage patterns
3. Select date range
4. Click **"Generate"** or **"Export"**
5. Download as PDF or CSV

### Monitoring System Health

1. Click **"System Status"**
2. Check:
   - Database connection
   - Redis cache status
   - API response times
   - Active users online
   - WebSocket connections

3. View logs:
   - Error logs
   - Activity logs
   - Audit trail

---

## Common Tasks

### Reset Your Password

1. On login page, click **"Forgot Password?"**
2. Enter your email address
3. Check your email for reset link
4. Click link in email
5. Enter new password
6. Click **"Update Password"**

### Change Your Role/Permissions

Contact your administrator to:
- Upgrade from Patient to Doctor
- Change specialization
- Modify access levels
- Update contact information

### Export Your Data

1. Go to **"Settings"** → **"Data"**
2. Click **"Export Data"**
3. Choose format (JSON, CSV, PDF)
4. Click **"Download"**
5. Your personal data will be exported

### Delete Your Account

1. Go to **"Settings"** → **"Account"**
2. Scroll to bottom
3. Click **"Delete Account"**
4. Confirm deletion
5. Your account and data will be permanently removed

---

## Troubleshooting

### I can't login
- Check if email address is correct
- Verify password is entered correctly
- Try **"Forgot Password"** to reset
- Clear browser cookies and try again
- Contact support@mediq.com

### My appointment isn't showing
- Refresh the page (F5)
- Try logging out and back in
- Check if you selected the correct doctor
- Verify the appointment date
- Contact clinic administrator

### Queue position seems wrong
- Queue updates every 10 seconds
- Try refreshing the page
- Check if doctor is running late
- Contact support if issue persists

### I'm not getting notifications
- Check browser notification settings
- Allow notifications when prompted
- Verify your email address in profile
- Check spam/junk email folder
- Go to Settings → Notifications

### The app is slow or loading
- Check your internet connection
- Try a different browser
- Clear browser cache
- Restart your browser
- Try again during off-peak hours

### I see an error message
- Note the error code
- Take a screenshot
- Refresh the page
- Try again
- Contact support with error details

---

## Browser Compatibility

MediQueue works best on:
- **Chrome**: Version 90+
- **Firefox**: Version 88+
- **Safari**: Version 14+
- **Edge**: Version 90+

### Mobile Support
- iOS Safari: iOS 14+
- Chrome Mobile: Android 10+

### Recommended Screen Size
- Desktop: 1920×1080 or larger
- Tablet: 768×1024
- Mobile: 375×667

---

## Tips & Tricks

### Save Time
- Book multiple appointments at once
- Use calendar view for faster selection
- Save favorite doctors
- Enable automatic reminders

### Better Experience
- Keep your profile updated
- Use dark mode for eye comfort
- Bookmark the app
- Install mobile app (if available)

### Get Help
- Hover over icons for explanations
- Use **"?"** button for help
- Read tooltips on buttons
- Contact support team

---

## Privacy & Security

### Your Data is Secure
- Encrypted connection (HTTPS)
- Secure authentication (JWT)
- Role-based access control
- Regular security audits

### Your Privacy
- We don't share your data
- We don't sell your information
- You can export/delete your data anytime
- HIPAA compliant (healthcare data)

### Report Security Issues
- Don't post publicly
- Email: security@mediq.com
- Include details and screenshots
- We'll respond within 24 hours

---

## Contact & Support

### Support Channels
- **Email**: support@mediq.com
- **Phone**: +1-800-MEDIQ-11
- **Chat**: Available 9 AM - 6 PM EST
- **Knowledge Base**: docs.mediq.com

### Business Hours
- Monday - Friday: 9 AM - 6 PM EST
- Saturday: 10 AM - 2 PM EST
- Sunday: Closed
- Holidays: Closed

### Emergency
- Critical issue: emergency@mediq.com
- Call: +1-800-MEDIQ-911
- Available 24/7 for critical outages
