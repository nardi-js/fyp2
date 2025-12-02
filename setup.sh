#!/bin/bash

echo "🎮 Setting up Skill Quest..."

echo "📦 Installing root dependencies..."
npm install

echo "📦 Installing backend dependencies..."
cd backend
npm install
cd ..

echo "📦 Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo "📝 Creating environment files..."

if [ ! -f backend/.env ]; then
    cat > backend/.env << EOF
PORT=5000
MONGODB_URI=mongodb://localhost:27017/skillquest
JWT_SECRET=$(openssl rand -base64 32)
JOB_API_KEY=your_job_api_key_here
NODE_ENV=development
EOF
    echo "✅ Created backend/.env"
else
    echo "⚠️  backend/.env already exists"
fi

if [ ! -f frontend/.env ]; then
    cat > frontend/.env << EOF
VITE_API_URL=http://localhost:5000
EOF
    echo "✅ Created frontend/.env"
else
    echo "⚠️  frontend/.env already exists"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "📋 Next steps:"
echo "1. Make sure MongoDB is running on your system"
echo "2. Seed the database: cd backend && node seed.js"
echo "3. Start the application: npm run dev"
echo ""
echo "🚀 The app will be available at:"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:5000"
