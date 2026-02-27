# Goals and Challenges System Design

## Overview

This document describes the comprehensive separation between **Goals** and **Challenges** in the HealthTrack application, covering database schemas, backend logic, API endpoints, and UI behavior.

---

## 1. Database Schemas

### Goal Model (`server/models/Goal.js`)

**Purpose**: Long-term, user-defined health objectives that are persistent and continuously tracked.

**Key Features**:
- **EndDate is optional** - Allows for long-term goals without fixed end dates
- **Status**: `active`, `completed`, `failed`, `paused`, `archived`
- **Pause/Resume functionality** - Users can pause and resume goals
- **Related challenges** - Links to challenges derived from goals
- **Progress tracking** - Current value, target, last update timestamp

**Schema Fields**:
```javascript
{
  userId: ObjectId,
  type: String (steps, distance, calories, water, sleep, workout, etc.),
  target: Number,
  current: Number,
  unit: String,
  startDate: Date,
  endDate: Date (optional), // NEW: Optional for long-term goals
  frequency: String (daily, weekly, monthly),
  status: String (active, completed, failed, paused, archived),
  lastProgressUpdate: Date, // NEW: Track last update
  relatedChallenges: [ObjectId] // NEW: Links to challenges
}
```

### Challenge Model (`server/models/Challenge.js`)

**Purpose**: Short-term, time-bound, system-generated or social tasks with fixed start/end dates.

**Key Features**:
- **Time-bound** - Always has startDate and endDate (required)
- **Completion criteria** - Multiple types: target-value, daily-consistency, streak, average
- **Rewards** - Points, badges, titles
- **Social participation** - Supports individual and social challenges
- **Goal-based** - Can be derived from user goals
- **Status tracking** - upcoming, active, completed, expired

**Schema Fields**:
```javascript
{
  title: String,
  description: String,
  challengeType: String (individual, social, streak, consistency, milestone),
  metric: String (steps, distance, calories, water, sleep, etc.),
  targetValue: Number,
  targetFrequency: String (daily, total, average),
  startDate: Date (required),
  endDate: Date (required),
  source: String (system, user-created, goal-based),
  relatedGoalId: ObjectId (optional),
  participants: [{
    userId: ObjectId,
    joinedAt: Date,
    progress: Number,
    completed: Boolean,
    completedAt: Date
  }],
  reward: {
    points: Number,
    badge: String,
    title: String
  },
  status: String (upcoming, active, completed, expired),
  completionCriteria: String (target-value, daily-consistency, streak, average),
  requiredDays: Number
}
```

---

## 2. API Endpoints

### Goals API (`/api/goals`)

#### Create Goal (POST `/api/goals`)
- **Change**: `endDate` is now optional
- Supports long-term persistent goals
- Fields: `type`, `target`, `unit`, `frequency`, `endDate` (optional)

#### Update Goal (PUT `/api/goals/:id`)
- Update goal properties including pause/resume via status
- Updates `lastProgressUpdate` timestamp

#### Pause Goal (POST `/api/goals/:id/pause`)
- **NEW**: Sets status to `paused`
- Prevents goal from being tracked while paused

#### Resume Goal (POST `/api/goals/:id/resume`)
- **NEW**: Sets status back to `active`
- Updates `lastProgressUpdate` timestamp

#### Get Goals (GET `/api/goals`)
- Returns user's goals filtered by status
- Supports query parameter: `?status=active`

#### Get Goal Progress (GET `/api/goals/progress`)
- Calculates current progress for all active goals
- Returns goals with `current`, `progressPercent`
- Uses today's health data from Fitbit or manual entry

#### Delete Goal (DELETE `/api/goals/:id`)
- Removes goal (does not affect related challenges)

### Challenges API (`/api/challenges`)

#### Create Challenge (POST `/api/challenges`)
- Create system or user-created challenges
- Auto-joins creator as participant
- Links to related goal if `relatedGoalId` provided
- Fields: `title`, `description`, `metric`, `targetValue`, `startDate`, `endDate`, `completionCriteria`, `reward`

#### Get Challenges (GET `/api/challenges`)
- Returns user's challenges (where user is participant)
- Enriched with user progress and participant info
- Supports query parameter: `?status=active`

#### Get Available Challenges (GET `/api/challenges/available`)
- Returns challenges user hasn't joined yet
- System-generated or social challenges
- Status: `upcoming` or `active`

#### Get Challenge Suggestions (GET `/api/challenges/suggestions`)
- **NEW**: AI-generated suggestions based on:
  - User's active goals
  - Historical health data patterns
  - Fitbit data analysis
  - Weak goal areas
- Returns up to 5 personalized challenge suggestions

#### Join Challenge (POST `/api/challenges/:id/join`)
- User joins an available challenge
- Adds user to participants array
- Validates challenge is still active/upcoming

#### Get Challenge Progress (GET `/api/challenges/:id/progress`)
- Calculates real-time progress for a challenge
- Returns: `totalValue`, `averageValue`, `daysMet`, `streak`, `progressPercent`, `isComplete`

#### Complete Challenge (POST `/api/challenges/:id/complete`)
- Manually evaluates and completes challenge if criteria met
- Awards rewards (points, badges)
- Updates related goal progress if `relatedGoalId` exists
- Sets participant `completed` status

---

## 3. Backend Logic Flow

### Goal Progress Tracking

**Daily Job** (runs at midnight):
1. Fetch all active goals
2. For each goal:
   - Get today's health data (Fitbit or manual)
   - Calculate current value based on goal type
   - Update `goal.current` and `lastProgressUpdate`
   - If `endDate` exists and passed:
     - Mark `completed` if target met
     - Mark `failed` if target not met
   - If no `endDate` (long-term goal):
     - Keep active, let user manually complete

### Challenge Evaluation

**Daily Job** (runs at midnight):
1. Fetch all active/upcoming challenges
2. For each challenge:
   - Update status: `upcoming` → `active` if start date reached
   - For each participant:
     - Calculate progress using `calculateChallengeProgress()`
     - Update `participant.progress`
     - Check completion criteria:
       - **target-value** (total): `totalValue >= targetValue`
       - **daily-consistency**: `daysMet >= requiredDays`
       - **streak**: `streak >= requiredDays`
       - **average**: `averageValue >= targetValue`
     - If complete: award rewards, update badge, update related goal
   - Mark challenge as `expired` if `endDate` passed

### Challenge Suggestions

**Weekly Job** (runs Monday 9 AM):
1. For each user:
   - Get active goals
   - Analyze goal performance (avg progress, consistency)
   - Identify weak areas (progress < 0.8 or consistency < 0.5)
   - Generate challenges for weak goal areas
   - Analyze Fitbit data patterns (if connected)
   - Suggest improvement challenges
   - Return top 5 personalized suggestions

**On-Demand** (API endpoint):
- Same logic as weekly job
- Returns suggestions immediately when user requests

### Relationship Between Goals and Challenges

1. **Challenge Derived from Goal**:
   - Created via `/api/challenges/suggestions`
   - `relatedGoalId` links challenge to goal
   - Goal's `relatedChallenges` array updated
   - Completing challenge updates goal progress

2. **Challenge Completes Goal**:
   - When challenge completion criteria met:
     - Calculate progress on related goal
     - Update `goal.current`
     - Check if goal target met → mark as `completed`

3. **Goal Suggests Challenges**:
   - Weak goal areas (low progress/consistency) trigger suggestions
   - 7-day consistency challenges to strengthen goals
   - 80% of goal target used as challenge target

---

## 4. UI Behavior

### Goals & Challenges Page (`client/src/pages/Goals.tsx`)

**Layout**: Tabbed interface with clear separation

#### Tab 1: "Goals" Tab
**Purpose**: Display and manage long-term health objectives

**Features**:
- **Header**: "Long-Term Health Goals" with description
- **Create Goal Button**: Opens form modal
  - Fields: Type, Target, Unit, Frequency, End Date (optional checkbox: "Ongoing goal")
  - If "Ongoing goal" checked: `endDate` is not required
- **Goal Cards**:
  - **Active Goals**:
    - Progress bar (continuous, not time-bound)
    - Current / Target values
    - Last updated timestamp
    - Actions: Pause, Edit, Delete
    - Shows related challenges count (if any)
  - **Paused Goals**:
    - Visual indicator (grayed out)
    - Resume button
  - **Completed Goals**:
    - Green badge: "✅ Completed"
    - Achievement date
    - Can be archived

**Microcopy**:
- "Goals are your long-term health objectives. They don't have fixed end dates and track your progress continuously."
- "Ongoing Goal" checkbox label
- "Pause Goal" button tooltip: "Temporarily stop tracking this goal"

#### Tab 2: "Challenges" Tab
**Purpose**: Display and manage short-term, time-bound challenges

**Features**:
- **Header**: "Short-Term Challenges" with description
- **Suggested Challenges Section**:
  - "Suggested for You" button
  - Shows AI-generated challenges based on goals/Fitbit
  - Each suggestion: Title, Description, Duration, Reward, "Join" button
- **Active Challenges**:
  - **Countdown Timer**: Days/hours remaining
  - Progress bar (time-bound)
  - Completion status (e.g., "5/7 days completed")
  - Progress details: Total value, Average, Streak, Days Met
  - "Complete Challenge" button (if criteria met)
  - Related goal link (if exists)
- **Completed Challenges**:
  - Green badge: "🏆 Completed"
  - Completion date
  - Rewards earned (points, badge)
  - "View Achievement" link

**Microcopy**:
- "Challenges are short-term, time-bound tasks that help you achieve your goals. Each challenge has a start date, end date, and rewards."
- "Days Remaining" label
- "Join Challenge" button tooltip
- "Complete Challenge" when criteria met

---

## 5. System Behavior Distinctions

### Goals Behavior

| Aspect | Behavior |
|--------|----------|
| **Duration** | Continuous, no fixed end date (unless specified) |
| **Tracking** | Updated daily via scheduled job |
| **Progress** | Cumulative, resets per frequency (daily/weekly/monthly) |
| **Completion** | User-driven or automatic if endDate set |
| **Status** | Active, Paused, Completed, Failed, Archived |
| **UI** | Progress bars show current/target (no countdown) |
| **Persistence** | Survives across time periods |

### Challenges Behavior

| Aspect | Behavior |
|--------|----------|
| **Duration** | Fixed start/end dates (required) |
| **Tracking** | Evaluated daily via scheduled job |
| **Progress** | Calculated over challenge period only |
| **Completion** | Automatic via job or manual via API |
| **Status** | Upcoming, Active, Completed, Expired |
| **UI** | Countdown timers, time-bound progress bars |
| **Persistence** | Expires after end date |

### Key Differences Summary

1. **Time**: Goals = ongoing; Challenges = fixed duration
2. **Source**: Goals = user-created; Challenges = system/user/social
3. **Progress**: Goals = continuous; Challenges = period-specific
4. **Rewards**: Goals = achievement; Challenges = points, badges, titles
5. **UI**: Goals = progress bars; Challenges = countdowns, completion status
6. **Pause**: Goals = can pause; Challenges = cannot pause (time-bound)

---

## 6. Error Handling

### Fitbit Data Sync Failures

**Graceful Handling**:
- If Fitbit sync fails during goal/challenge evaluation:
  - Log error but continue with available data
  - Use manual user-logged data as fallback
  - Show warning in UI: "Fitbit data unavailable, using manual entries"
  - Retry sync on next scheduled job

**Implementation**:
```javascript
try {
  const fitbitData = await fitbitService.syncFitbitData(user);
  // Use Fitbit data
} catch (error) {
  console.error('Fitbit sync failed:', error);
  // Fallback to manual health data
  const manualData = await HealthData.findOne({ userId, date: today });
}
```

### Challenge Completion Edge Cases

- **Expired Challenges**: Mark as expired, don't award rewards
- **Incomplete Challenges**: Show progress, allow manual completion if criteria met
- **Missing Health Data**: Use 0 as default, calculate progress accordingly

---

## 7. Testing Recommendations

1. **Goal Progress**: Verify daily job updates goals correctly
2. **Challenge Evaluation**: Test all completion criteria types
3. **Pause/Resume**: Ensure paused goals don't update progress
4. **Challenge Suggestions**: Verify suggestions align with weak goal areas
5. **Reward System**: Confirm points/badges awarded on completion
6. **Date Handling**: Test timezone and date boundary cases
7. **Fitbit Failures**: Simulate sync failures, verify fallback behavior

---

## 8. Future Enhancements

- **Social Challenges**: Leaderboards, team competitions
- **Challenge Templates**: Pre-defined challenge types
- **Goal Templates**: Quick-start goal suggestions
- **Streak Tracking**: Visual streak indicators for goals/challenges
- **Notifications**: Push notifications for challenge deadlines, goal milestones
- **Analytics**: Goal/challenge completion rates, improvement metrics

---

## Summary

This design provides a **clear, functional separation** between Goals (long-term, persistent) and Challenges (short-term, time-bound) with:

✅ **Separate database models** with distinct schemas  
✅ **Dedicated API endpoints** for each entity  
✅ **Scheduled jobs** for automated tracking and evaluation  
✅ **AI-powered suggestions** linking challenges to goals  
✅ **Clear UI distinctions** with tabs, labels, and microcopy  
✅ **Graceful error handling** for Fitbit and data sync failures  

The system enables users to set long-term health objectives while engaging in short-term challenges that help them achieve those goals.
