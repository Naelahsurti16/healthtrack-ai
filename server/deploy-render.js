// Quick deployment helper - Upload this to Render manually
// This file helps verify the deployment works

console.log('HealthTrack Backend Server');
console.log('Checking configuration...');

// Check environment variables
const requiredVars = ['MONGODB_URI', 'JWT_SECRET'];
const missingVars = requiredVars.filter(v => !process.env[v]);

if (missingVars.length > 0) {
  console.error('❌ Missing environment variables:', missingVars.join(', '));
  console.error('Please set these in Render dashboard → Environment tab');
  process.exit(1);
}

console.log('✅ All environment variables present');
console.log('✅ Server ready to start');

// This file can be used to test deployment
// Delete it after deployment if you want
