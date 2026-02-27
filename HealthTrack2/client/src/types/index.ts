export interface User {
  id: string;
  name: string;
  email: string;
  age?: number;
  gender?: string;
  height?: number;
  weight?: number;
}

export interface HealthData {
  _id?: string;
  userId?: string;
  date?: string;
  steps: number;
  distance: number;
  activeMinutes: number;
  caloriesBurned: number;
  waterIntake: number;
  caloriesConsumed: number;
  sleep?: {
    duration: number;
    quality: string;
    bedtime?: string;
    wakeTime?: string;
  };
  heartRate?: {
    average: number;
    resting: number;
    max: number;
  };
  mood: string;
  stressLevel: number;
  meditationMinutes: number;
  workouts: Array<{
    type: string;
    duration: number;
    calories: number;
    intensity: string;
    notes?: string;
  }>;
  meals: Array<{
    name: string;
    calories: number;
    protein?: number;
    carbs?: number;
    fats?: number;
  }>;
}

export interface Goal {
  _id: string;
  type: string;
  target: number;
  current: number;
  unit: string;
  startDate: string;
  endDate: string;
  frequency: string;
  status: string;
  progressPercent?: number;
}

export interface MedicalRecord {
  _id: string;
  type: string;
  title: string;
  description?: string;
  date: string;
  medication?: {
    name: string;
    dosage: string;
    frequency: string;
    startDate?: string;
    endDate?: string;
  };
  vaccination?: {
    name: string;
    dose: string;
    nextDueDate?: string;
    provider?: string;
  };
  checkup?: {
    type: string;
    doctor?: string;
    notes?: string;
    nextAppointment?: string;
  };
}

export interface Badge {
  _id: string;
  badgeType: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: string;
}

export interface Alert {
  type: string;
  category: string;
  message: string;
  description: string;
  severity: string;
  timestamp: string;
}
