# Skill Quest - Installation Guide

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v6 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** package manager

## Quick Start

### 1. Clone or Navigate to Project

```bash
cd /home/xia-xia/Downloads/fyp2
```

### 2. Run Setup Script

```bash
chmod +x setup.sh
./setup.sh
```

This will:
- Install all dependencies for root, backend, and frontend
- Create `.env` files with default configuration
- Generate a secure JWT secret

### 3. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# On Linux/Mac
sudo systemctl start mongod

# Or using mongod directly
mongod --dbpath /path/to/your/data/directory
```

### 4. Seed the Database

Populate the database with initial skills, missions, and achievements:

```bash
cd backend
node seed.js
cd ..
```

### 5. Start the Application

```bash
npm run dev
```

This will start both the backend and frontend servers concurrently.

## Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## Manual Installation (Alternative)

If you prefer to install manually:

### Backend Setup

```bash
cd backend
npm install

# Create .env file
cat > .env << EOF
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skillquest
JWT_SECRET=$(openssl rand -base64 32)
JOB_API_KEY=your_job_api_key_here
NODE_ENV=development
EOF

# Seed database
node seed.js

# Start backend
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install

# Create .env file
cat > .env << EOF
VITE_API_URL=http://localhost:5000
EOF

# Start frontend
npm run dev
```

## Environment Variables

### Backend (.env)

```env
PORT=5000                                          # Backend server port
MONGODB_URI=mongodb://localhost:27017/skillquest  # MongoDB connection string
JWT_SECRET=your_secret_key                        # JWT signing secret
JOB_API_KEY=your_api_key                         # External job API key (optional)
NODE_ENV=development                              # Environment mode
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000               # Backend API URL
```

## Testing the Application

### 1. Create an Account

- Navigate to http://localhost:5173
- Click "Sign Up"
- Enter your details (email, username, password)
- You'll be automatically logged in

### 2. Explore Features

- **Dashboard**: View your level, XP, streak, and achievements
- **Skills**: Browse and take skills
- **Missions**: Complete missions to defeat monsters and earn XP
- **Jobs**: View job recommendations based on your skills
- **Profile**: Manage your account and view statistics

## Troubleshooting

### MongoDB Connection Issues

If you see "MongoDB connection error":

1. Ensure MongoDB is running:
   ```bash
   sudo systemctl status mongod
   ```

2. Check if MongoDB is accessible:
   ```bash
   mongosh
   ```

3. Verify the connection string in `backend/.env`

### Port Already in Use

If port 5000 or 5173 is already in use:

1. Change the port in the respective `.env` file
2. Update the API URL in `frontend/.env` if you change the backend port

### Dependencies Issues

If you encounter dependency issues:

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
rm -rf backend/node_modules backend/package-lock.json
rm -rf frontend/node_modules frontend/package-lock.json

# Run setup again
./setup.sh
```

## Development

### Backend Development

```bash
cd backend
npm run dev  # Starts with nodemon for auto-reload
```

### Frontend Development

```bash
cd frontend
npm run dev  # Starts Vite dev server with HMR
```

### Database Management

```bash
# Access MongoDB shell
mongosh

# Use the database
use skillquest

# View collections
show collections

# Query users
db.users.find()

# Query skills
db.skills.find()

# Clear all data (careful!)
db.dropDatabase()
```

## Production Build

### Backend

```bash
cd backend
npm start
```

### Frontend

```bash
cd frontend
npm run build
npm run preview
```

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the README.md for feature documentation
3. Check the console logs for error messages
