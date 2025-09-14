const fs = require('fs');
const path = require('path');

// Create .env file for backend
const envContent = `# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/healthcare_appointments

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:3000`;

const envPath = path.join(__dirname, 'backend', '.env');
fs.writeFileSync(envPath, envContent);

console.log('✅ Created backend/.env file');
console.log('📝 Please update the MongoDB URI and JWT secret in backend/.env');
console.log('🚀 Run "npm run install-all" to install dependencies');
console.log('🏃 Run "npm run dev" to start both frontend and backend');
