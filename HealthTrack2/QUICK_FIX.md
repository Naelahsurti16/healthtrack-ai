# Quick Fix for MongoDB Connection Error

## The Error
The "Server error" you're seeing is because MongoDB database is not connected.

## Fastest Solution (5 minutes) - MongoDB Atlas

### Step 1: Create Free MongoDB Atlas Account
1. Go to: **https://www.mongodb.com/cloud/atlas/register**
2. Click "Try Free"
3. Sign up with your email (or use Google/GitHub)

### Step 2: Create Free Cluster
1. After signing up, you'll see "Create a deployment"
2. Select **FREE** tier (M0 Sandbox)
3. Choose any cloud provider and region (closest to you)
4. Click "Create Deployment" (takes 3-5 minutes)

### Step 3: Create Database User
1. You'll be prompted to create a database user
2. **Username**: Choose any (e.g., `healthtrackuser`)
3. **Password**: Create a strong password (SAVE THIS!)
4. Click "Create Database User"

### Step 4: Allow Network Access
1. Click "Add My Current IP Address"
2. OR click "Allow Access from Anywhere" (for development)
3. Click "Finish and Close"

### Step 5: Get Connection String
1. Click "Connect" button on your cluster
2. Choose "Connect your application"
3. Copy the connection string (looks like):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 6: Update Your .env File
1. Open `server/.env` file
2. Replace the connection string:
   - Replace `<username>` with your database username
   - Replace `<password>` with your database password
   - Add `/healthtrack` before the `?` (or replace the database name)
   
   **Final format should be:**
   ```
   MONGODB_URI=mongodb+srv://healthtrackuser:yourpassword@cluster0.xxxxx.mongodb.net/healthtrack?retryWrites=true&w=majority
   ```

### Step 7: Restart Server
```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

You should see: **"MongoDB connected"** in the console!

---

## Alternative: Install MongoDB Locally

If you prefer local MongoDB:

1. **Download MongoDB Community Server:**
   - Go to: https://www.mongodb.com/try/download/community
   - Select Windows, MSI package
   - Download and install

2. **Start MongoDB Service:**
   - MongoDB should start automatically as a Windows service
   - Or run: `mongod` in a terminal

3. **The default connection in `server/.env` should work:**
   ```
   MONGODB_URI=mongodb://localhost:27017/healthtrack
   ```

4. **Restart the server**

---

## Need Help?

Run the setup script:
```powershell
.\setup-mongodb.ps1
```

Or manually edit `server/.env` with your MongoDB connection string.
