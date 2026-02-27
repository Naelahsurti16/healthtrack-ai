# HealthTrack - Next-Gen Smart Health Tracker & Wellness Platform

A comprehensive health tracking platform that allows users to monitor, analyze, and improve their overall wellness by tracking a wide range of daily health parameters.

## Features

### Core Tracking
- **Physical Activity**: Steps, distance, active minutes, calories burned
- **Heart Rate**: Average, resting, and maximum heart rate monitoring
- **Sleep**: Duration, quality, and sleep pattern analysis
- **Nutrition**: Water intake, calorie consumption, meal logging with macronutrients
- **Mental Health**: Mood tracking, stress levels, meditation minutes
- **Workouts**: Log workouts with type, duration, calories, and intensity

### Analytics & Insights
- **Trend Analysis**: Visual charts showing health metrics over time
- **Personalized Insights**: AI-powered recommendations based on your data
- **Weekly/Monthly Summaries**: Comprehensive health summaries
- **Comparative Analysis**: Track progress over different time periods

### Goal Setting & Gamification
- **Smart Goals**: Set daily, weekly, or monthly goals for any metric
- **Progress Tracking**: Visual progress bars and percentage completion
- **Badges & Achievements**: Earn badges for milestones and consistency
- **Streaks**: Track your activity streaks
- **Leaderboards**: (Ready for social features)

### Medical Tracking
- **Medications**: Track medications with dosages, frequency, and reminders
- **Vaccinations**: Record vaccinations with next due dates
- **Checkups**: Schedule and track medical appointments
- **Medical Reports**: Store and organize medical documents
- **Reminders**: Get alerts for upcoming appointments and medication schedules

### Alerts & Notifications
- **Low Activity Alerts**: Notifications when activity is below recommended levels
- **Heart Rate Warnings**: Alerts for unusual heart rate patterns
- **Sleep Quality Warnings**: Notifications for insufficient sleep
- **Hydration Reminders**: Alerts for low water intake
- **Stress Level Warnings**: Notifications when stress is elevated

### Security & Privacy
- **Secure Authentication**: JWT-based authentication
- **Data Encryption**: Secure storage of sensitive health data
- **User Privacy**: Complete control over your health data

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **JWT** for authentication
- **Socket.io** for real-time updates
- **Express Validator** for input validation

### Frontend
- **React** with TypeScript
- **React Router** for navigation
- **Chart.js** for data visualizations
- **Tailwind CSS** for styling
- **Axios** for API calls
- **Socket.io Client** for real-time features

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd HealthTrack2
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/healthtrack
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   NODE_ENV=development
   ```

   Create a `.env` file in the `client` directory:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

5. **Run the application**
   
   For development (runs both server and client):
   ```bash
   npm run dev
   ```
   
   Or run separately:
   ```bash
   # Terminal 1 - Backend
   npm run server
   
   # Terminal 2 - Frontend
   npm run client
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Project Structure

```
HealthTrack2/
├── server/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth middleware
│   └── index.js         # Server entry point
├── client/
│   ├── public/          # Static files
│   └── src/
│       ├── components/  # React components
│       ├── pages/       # Page components
│       ├── contexts/    # React contexts
│       ├── services/    # API services
│       └── App.tsx      # Main app component
└── package.json         # Root package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Health Data
- `GET /api/health/today` - Get today's health data
- `POST /api/health` - Create/update health data
- `GET /api/health` - Get health data for date range
- `POST /api/health/workout` - Add workout
- `POST /api/health/meal` - Add meal

### Goals
- `GET /api/goals` - Get user's goals
- `POST /api/goals` - Create new goal
- `PUT /api/goals/:id` - Update goal
- `DELETE /api/goals/:id` - Delete goal
- `GET /api/goals/progress` - Get goal progress

### Analytics
- `GET /api/analytics/summary` - Get health summary
- `GET /api/analytics/trends` - Get trend data
- `GET /api/analytics/insights` - Get personalized insights

### Medical Records
- `GET /api/medical` - Get medical records
- `POST /api/medical` - Create medical record
- `PUT /api/medical/:id` - Update record
- `DELETE /api/medical/:id` - Delete record
- `GET /api/medical/upcoming` - Get upcoming reminders

### Gamification
- `GET /api/gamification/badges` - Get user badges
- `POST /api/gamification/check-badges` - Check for new badges
- `GET /api/gamification/stats` - Get gamification stats

### Alerts
- `GET /api/alerts` - Get health alerts

## Usage Guide

### Getting Started
1. Register a new account or login
2. Complete your profile with basic information
3. Start tracking your health data daily
4. Set goals to stay motivated
5. View analytics to understand your patterns
6. Earn badges by achieving milestones

### Daily Tracking
- Log your steps, distance, and active minutes
- Record workouts with details
- Track meals and water intake
- Monitor sleep duration and quality
- Record heart rate measurements
- Track your mood and stress levels
- Log meditation sessions

### Setting Goals
- Choose a metric (steps, calories, water, etc.)
- Set a target value
- Choose frequency (daily, weekly, monthly)
- Set an end date
- Track your progress

### Viewing Analytics
- Switch between week, month, and year views
- Select different metrics to visualize
- Review personalized insights
- Track trends over time

## Future Enhancements

- [ ] Integration with wearable devices (Fitbit, Apple Watch, etc.)
- [ ] Social features and leaderboards
- [ ] Mobile app (React Native)
- [ ] Advanced AI predictions
- [ ] Export health data
- [ ] Integration with fitness apps
- [ ] Push notifications
- [ ] Dark mode
- [ ] Multi-language support

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License

## Support

For support, email support@healthtrack.com or create an issue in the repository.

---

Built with ❤️ for better health and wellness
