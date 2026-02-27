# Quick Setup Guide

## Prerequisites

Before starting, ensure you have:
- Node.js (v14 or higher) installed
- MongoDB installed and running (or use MongoDB Atlas cloud)

## Step-by-Step Setup

### 1. Install MongoDB

**Windows:**
- Download from https://www.mongodb.com/try/download/community
- Install and start MongoDB service

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

**Or use MongoDB Atlas (Cloud):**
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get your connection string

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

Or use the convenience script:
```bash
npm run install-all
```

### 3. Configure Environment Variables

**Server Configuration:**

Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/healthtrack
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

If using MongoDB Atlas, replace `MONGODB_URI` with your connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/healthtrack
```

**Client Configuration:**

Create `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Start the Application

**Option 1: Run both together (Recommended for development)**
```bash
npm run dev
```

**Option 2: Run separately**

Terminal 1 (Backend):
```bash
cd server
npm run dev
```

Terminal 2 (Frontend):
```bash
cd client
npm start
```

### 5. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## First Time Usage

1. Open http://localhost:3000 in your browser
2. Click "Sign up" to create a new account
3. Fill in your profile information
4. Start tracking your health data!

## Troubleshooting

### MongoDB Connection Issues

If you see "MongoDB connection error":
- Ensure MongoDB is running: `mongod` or check service status
- Verify the connection string in `server/.env`
- Check firewall settings if using remote MongoDB

### Port Already in Use

If port 5000 or 3000 is already in use:
- Change `PORT` in `server/.env`
- Update `REACT_APP_API_URL` in `client/.env` accordingly
- Or stop the process using the port

### Module Not Found Errors

```bash
# Delete node_modules and reinstall
rm -rf node_modules server/node_modules client/node_modules
npm run install-all
```

### CORS Errors

Ensure the backend is running before starting the frontend, and verify the API URL in `client/.env` matches your backend port.

## Production Build

To build for production:

```bash
cd client
npm run build
```

The production build will be in `client/build/`.

For production deployment:
- Use a process manager like PM2
- Set up environment variables on your hosting platform
- Use a production MongoDB instance
- Configure proper CORS settings
- Use HTTPS

## Need Help?

Check the main README.md for more detailed information about features and API documentation.
