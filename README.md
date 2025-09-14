# Healthcare Appointment Management System

A full-stack web application for managing medical appointments with support for patients, doctors, and administrators.

## Features

- **Patient Registration & Authentication**: Secure JWT-based authentication
- **Doctor Management**: Admin can create and manage doctor profiles
- **Appointment Booking**: Patients can search doctors and book appointments
- **Appointment Management**: Doctors can approve/reject appointment requests
- **Status Tracking**: Real-time appointment status updates
- **Role-based Access Control**: Different permissions for patients, doctors, and admins

## Technology Stack

- **Frontend**: React.js with Tailwind CSS
- **Backend**: Java Spring Boot
- **Database**: MySQL
- **Authentication**: JWT tokens

## Project Structure

```
healthcare-appointment-system/
├── frontend/          # React.js frontend application
├── backend/           # Java Spring Boot backend API
├── package.json       # Root package.json for scripts
└── README.md         # This file
```

## Getting Started

### Prerequisites

- Java 17 or higher
- Maven 3.6 or higher
- MySQL 8.0 or higher
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies for all parts:
   ```bash
   npm run install-all
   ```

3. Set up MySQL database:
   - Create a database named `healthcare_appointments`
   - Update database credentials in `backend/src/main/resources/application.yml`

4. Start the development servers:
   ```bash
   # Option 1: Use the convenient batch script (Windows)
   start-dev.bat
   
   # Option 2: Use npm script
   npm run dev
   
   # Option 3: Start manually
   # Terminal 1 - Backend
   cd backend && mvn spring-boot:run
   
   # Terminal 2 - Frontend
   cd frontend && npm start
   ```

This will start both the backend server (port 5000) and frontend development server (port 3000).

## Demo Accounts

The following demo accounts are automatically created on first startup:

- **Patient**: patient@demo.com / password123
- **Doctor**: doctor@demo.com / password123
- **Admin**: admin@demo.com / password123

## Troubleshooting

If you encounter login issues:

1. **Test API Connection**: Open `test-api.html` in your browser
2. **Check Backend**: Visit http://localhost:5000/api/health
3. **Verify Database**: Ensure MySQL is running and database exists
4. **Review Logs**: Check browser console and backend terminal for errors

For detailed troubleshooting steps, see `TROUBLESHOOTING.md`.

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Patient registration

### Doctors
- `GET /api/doctors` - Get all doctors (with optional filters)
- `POST /api/doctors` - Create doctor profile (Admin only)
- `GET /api/doctors/:id/availability` - Get doctor availability

### Appointments
- `GET /api/appointments` - Get user's appointments
- `POST /api/appointments` - Book new appointment (Patient only)
- `PUT /api/appointments/:id/approve` - Approve appointment (Doctor/Admin)
- `PUT /api/appointments/:id/reject` - Reject appointment (Doctor/Admin)

## User Roles

- **Patient**: Can register, search doctors, book appointments, track status
- **Doctor**: Can view/manage appointments, set availability, manage profile
- **Admin**: Full system access, manage doctors, view reports

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request
