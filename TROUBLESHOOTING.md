# Healthcare App - Troubleshooting Guide

## Common Login Issues and Solutions

### 1. Network Connection Issues

**Problem**: "Network error. Please check your connection."

**Solutions**:
- Ensure backend server is running on port 5000
- Check if MySQL database is running
- Verify CORS configuration allows frontend origin

**Test**: Open `test-api.html` in browser and click "Test Health Endpoint"

### 2. Backend Not Starting

**Problem**: Backend server fails to start

**Solutions**:
- Check if MySQL is running: `net start mysql` (Windows)
- Verify database credentials in `backend/src/main/resources/application.yml`
- Ensure Java 17+ is installed: `java -version`
- Check if port 5000 is available: `netstat -an | findstr :5000`

### 3. Database Connection Issues

**Problem**: "Failed to connect to database"

**Solutions**:
- Create database: `CREATE DATABASE healthcare_appointments;`
- Update database password in `application.yml`
- Check MySQL service status

### 4. Demo Users Not Found

**Problem**: "Invalid email or password" with demo credentials

**Solutions**:
- Demo users are created automatically on first backend startup
- Check backend console for "Created demo user" messages
- Manually create users if needed

### 5. CORS Issues

**Problem**: "Access to fetch blocked by CORS policy"

**Solutions**:
- Ensure backend CORS allows `http://localhost:3000`
- Check browser developer tools for CORS errors
- Restart both servers after configuration changes

## Demo Accounts

Use these accounts for testing:

- **Patient**: patient@demo.com / password123
- **Doctor**: doctor@demo.com / password123  
- **Admin**: admin@demo.com / password123

## Quick Start Commands

### Start Both Servers (Windows)
```bash
# Option 1: Use batch script
start-dev.bat

# Option 2: Manual start
# Terminal 1 - Backend
cd backend
mvn spring-boot:run

# Terminal 2 - Frontend  
cd frontend
npm start
```

### Test API Connection
1. Open `test-api.html` in browser
2. Click "Test Health Endpoint" - should show "OK"
3. Click "Test Login" - should show welcome message

## Environment Setup

### Frontend (.env file)
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_BACKEND_URL=http://localhost:5000
```

### Backend (application.yml)
```yaml
server:
  port: 5000

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/healthcare_appointments
    username: root
    password: YOUR_MYSQL_PASSWORD
```

## Debug Steps

1. **Check Backend Health**:
   - Visit: http://localhost:5000/api/health
   - Should return JSON with status "OK"

2. **Check Frontend Console**:
   - Open browser developer tools
   - Look for network errors or API call failures

3. **Check Backend Logs**:
   - Look for authentication errors
   - Check database connection messages

4. **Verify Database**:
   - Connect to MySQL
   - Check if `users` table exists and has demo data

## Port Configuration

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000  
- **MySQL**: localhost:3306

Make sure these ports are not blocked by firewall or used by other applications.