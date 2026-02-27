import React, { useState } from 'react';

const DietExercise: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'diet' | 'exercise'>('diet');

  // Sample diet plans (can be made dynamic later)
  const dietPlans = {
    general: {
      breakfast: 'Oatmeal with fruits and nuts, or whole grain toast with eggs and avocado',
      lunch: 'Grilled chicken/fish with brown rice and steamed vegetables, or quinoa salad with mixed greens',
      dinner: 'Lean protein (chicken/fish/tofu) with sweet potato and roasted vegetables',
      snacks: 'Greek yogurt, fresh fruits, nuts, or hummus with vegetables',
      notes: 'Focus on whole foods, balanced macronutrients, and stay hydrated throughout the day.'
    },
    weightLoss: {
      breakfast: 'Greek yogurt with berries and a sprinkle of chia seeds, or vegetable omelet',
      lunch: 'Grilled chicken salad with mixed greens, vegetables, and light dressing',
      dinner: 'Baked fish with steamed vegetables and a small portion of quinoa',
      snacks: 'Apple slices with almond butter, or cucumber with hummus',
      notes: 'Create a calorie deficit while maintaining nutrient density. Include lean proteins and fiber-rich foods.'
    },
    muscleGain: {
      breakfast: 'Protein-rich breakfast: eggs, whole grain toast, and Greek yogurt',
      lunch: 'Chicken breast with brown rice, sweet potato, and broccoli',
      dinner: 'Lean beef or salmon with quinoa and mixed vegetables',
      snacks: 'Protein shake, nuts, or cottage cheese with fruits',
      notes: 'Increase protein intake (1.6-2.2g per kg body weight) and consume adequate calories for muscle growth.'
    },
    heartHealth: {
      breakfast: 'Oatmeal with berries and walnuts, or whole grain cereal with low-fat milk',
      lunch: 'Salmon salad with leafy greens, or Mediterranean-style wrap with vegetables',
      dinner: 'Baked fish with whole grains and steamed vegetables',
      snacks: 'Nuts, fruits, or vegetables with hummus',
      notes: 'Focus on omega-3 fatty acids, fiber, and limit saturated fats. Include plenty of fruits and vegetables.'
    },
    diabetes: {
      breakfast: 'Whole grain toast with avocado and eggs, or Greek yogurt with berries',
      lunch: 'Grilled chicken with quinoa and non-starchy vegetables',
      dinner: 'Baked fish with brown rice and steamed vegetables',
      snacks: 'Nuts, cheese, or vegetables with hummus',
      notes: 'Monitor carbohydrate intake, choose complex carbs, and maintain consistent meal timing.'
    }
  };

  // Sample exercise plans
  const exercisePlans = {
    beginner: [
      {
        name: 'Walking',
        duration: '20-30 minutes',
        frequency: '5 days per week',
        description: 'Start with brisk walking. Gradually increase pace and duration as fitness improves.'
      },
      {
        name: 'Bodyweight Squats',
        duration: '3 sets of 10-15 reps',
        frequency: '3 times per week',
        description: 'Stand with feet shoulder-width apart, lower into squat position, then return to standing.'
      },
      {
        name: 'Push-ups (Modified)',
        duration: '3 sets of 5-10 reps',
        frequency: '3 times per week',
        description: 'Start with knee push-ups or wall push-ups. Progress to full push-ups as strength improves.'
      },
      {
        name: 'Plank',
        duration: '3 sets of 20-30 seconds',
        frequency: '3 times per week',
        description: 'Hold plank position, keeping body straight from head to heels.'
      }
    ],
    intermediate: [
      {
        name: 'Running/Jogging',
        duration: '25-40 minutes',
        frequency: '4-5 days per week',
        description: 'Mix of steady-state running and interval training to improve cardiovascular fitness.'
      },
      {
        name: 'Strength Training',
        duration: '45-60 minutes',
        frequency: '3-4 times per week',
        description: 'Full-body workout including squats, deadlifts, bench press, and rows. Focus on compound movements.'
      },
      {
        name: 'HIIT Workouts',
        duration: '20-30 minutes',
        frequency: '2-3 times per week',
        description: 'High-intensity interval training: 30 seconds work, 30 seconds rest. Exercises like burpees, mountain climbers, jumping jacks.'
      },
      {
        name: 'Yoga/Pilates',
        duration: '30-45 minutes',
        frequency: '2-3 times per week',
        description: 'Improve flexibility, core strength, and mental well-being through yoga or Pilates sessions.'
      }
    ],
    advanced: [
      {
        name: 'Advanced Strength Training',
        duration: '60-90 minutes',
        frequency: '4-5 times per week',
        description: 'Split training: Push/Pull/Legs or Upper/Lower. Focus on progressive overload and compound movements.'
      },
      {
        name: 'Cardio Endurance',
        duration: '45-60 minutes',
        frequency: '3-4 times per week',
        description: 'Long-distance running, cycling, or swimming to build cardiovascular endurance.'
      },
      {
        name: 'CrossFit/Functional Training',
        duration: '45-60 minutes',
        frequency: '4-5 times per week',
        description: 'High-intensity functional movements combining strength and cardio for overall fitness.'
      },
      {
        name: 'Sports-Specific Training',
        duration: '60-90 minutes',
        frequency: '5-6 times per week',
        description: 'Sport-specific drills, agility training, and performance-focused workouts.'
      }
    ],
    lowImpact: [
      {
        name: 'Swimming',
        duration: '30-45 minutes',
        frequency: '3-4 times per week',
        description: 'Full-body, low-impact exercise. Great for joint health and cardiovascular fitness.'
      },
      {
        name: 'Cycling',
        duration: '30-45 minutes',
        frequency: '3-4 times per week',
        description: 'Low-impact cardio exercise. Can be done outdoors or on a stationary bike.'
      },
      {
        name: 'Yoga',
        duration: '30-60 minutes',
        frequency: '3-5 times per week',
        description: 'Improves flexibility, strength, balance, and mental well-being. Suitable for all fitness levels.'
      },
      {
        name: 'Pilates',
        duration: '30-45 minutes',
        frequency: '3 times per week',
        description: 'Focuses on core strength, flexibility, and body alignment. Low-impact and joint-friendly.'
      }
    ]
  };

  const [selectedDietPlan, setSelectedDietPlan] = useState<keyof typeof dietPlans>('general');
  const [selectedExercisePlan, setSelectedExercisePlan] = useState<keyof typeof exercisePlans>('beginner');

  return (
    <div className="px-4 py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Diet & Exercise Plans</h1>
        <p className="text-gray-600 mt-1">General diet plans and exercise recommendations for your health goals</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('diet')}
            className={`${
              activeTab === 'diet'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
          >
            <span className="mr-2">🍽️</span>
            Diet Plans
          </button>
          <button
            onClick={() => setActiveTab('exercise')}
            className={`${
              activeTab === 'exercise'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
          >
            <span className="mr-2">💪</span>
            Exercise Plans
          </button>
        </nav>
      </div>

      {/* Diet Plans Tab */}
      {activeTab === 'diet' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Diet Plan Type</label>
              <select
                value={selectedDietPlan}
                onChange={(e) => setSelectedDietPlan(e.target.value as keyof typeof dietPlans)}
                className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              >
                <option value="general">General Healthy Diet</option>
                <option value="weightLoss">Weight Loss</option>
                <option value="muscleGain">Muscle Gain</option>
                <option value="heartHealth">Heart Health</option>
                <option value="diabetes">Diabetes Management</option>
              </select>
            </div>

            {dietPlans[selectedDietPlan] && (
              <div>
                <h3 className="text-xl font-semibold mb-4 text-green-700">
                  {selectedDietPlan === 'general' && '🍽️ General Healthy Diet Plan'}
                  {selectedDietPlan === 'weightLoss' && '⚖️ Weight Loss Diet Plan'}
                  {selectedDietPlan === 'muscleGain' && '💪 Muscle Gain Diet Plan'}
                  {selectedDietPlan === 'heartHealth' && '❤️ Heart Health Diet Plan'}
                  {selectedDietPlan === 'diabetes' && '🩺 Diabetes Management Diet Plan'}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">🍳 Breakfast</h4>
                    <p className="text-sm text-gray-700">{dietPlans[selectedDietPlan].breakfast}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">🍽️ Lunch</h4>
                    <p className="text-sm text-gray-700">{dietPlans[selectedDietPlan].lunch}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">🌙 Dinner</h4>
                    <p className="text-sm text-gray-700">{dietPlans[selectedDietPlan].dinner}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">🍪 Snacks</h4>
                    <p className="text-sm text-gray-700">{dietPlans[selectedDietPlan].snacks}</p>
                  </div>
                </div>
                
                {dietPlans[selectedDietPlan].notes && (
                  <div className="mt-4 bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">📋 Important Notes</h4>
                    <p className="text-sm text-gray-700">{dietPlans[selectedDietPlan].notes}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> These are general recommendations. For personalized diet plans based on your medical reports, 
              upload your medical reports in the <strong>Medical</strong> section to get AI-generated suggestions tailored to your specific conditions.
            </p>
          </div>
        </div>
      )}

      {/* Exercise Plans Tab */}
      {activeTab === 'exercise' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Exercise Plan</label>
              <select
                value={selectedExercisePlan}
                onChange={(e) => setSelectedExercisePlan(e.target.value as keyof typeof exercisePlans)}
                className="w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="lowImpact">Low Impact (Joint-Friendly)</option>
              </select>
            </div>

            {exercisePlans[selectedExercisePlan] && (
              <div>
                <h3 className="text-xl font-semibold mb-4 text-blue-700">
                  💪 {selectedExercisePlan === 'beginner' && 'Beginner Exercise Plan'}
                  {selectedExercisePlan === 'intermediate' && 'Intermediate Exercise Plan'}
                  {selectedExercisePlan === 'advanced' && 'Advanced Exercise Plan'}
                  {selectedExercisePlan === 'lowImpact' && 'Low Impact Exercise Plan'}
                </h3>
                
                <div className="space-y-4">
                  {exercisePlans[selectedExercisePlan].map((exercise, idx) => (
                    <div key={idx} className="bg-blue-50 p-4 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-lg">{exercise.name}</h4>
                        <div className="text-sm text-gray-600">
                          <span className="mr-3">⏱️ {exercise.duration}</span>
                          <span>📅 {exercise.frequency}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700">{exercise.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> These are general exercise recommendations. For personalized exercise plans based on your medical conditions, 
              upload your medical reports in the <strong>Medical</strong> section to get AI-generated suggestions tailored to your specific health needs.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default DietExercise;
