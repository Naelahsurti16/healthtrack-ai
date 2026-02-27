const fs = require('fs');
const pdf = require('pdf-parse');

/**
 * Extract text from PDF file
 */
async function extractTextFromPDF(filePath) {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    return data.text;
  } catch (error) {
    console.error('Error extracting PDF text:', error);
    throw new Error('Failed to extract text from PDF');
  }
}

/**
 * Analyze medical report and extract key information
 */
function analyzeMedicalReport(text) {
  const lowerText = text.toLowerCase();
  
  // Extract conditions/diseases
  const conditions = [];
  const conditionKeywords = [
    'diabetes', 'hypertension', 'high blood pressure', 'obesity', 'overweight',
    'arthritis', 'asthma', 'heart disease', 'cholesterol', 'high cholesterol',
    'anemia', 'vitamin d deficiency', 'calcium deficiency', 'iron deficiency',
    'thyroid', 'hypothyroidism', 'hyperthyroidism', 'kidney disease',
    'liver disease', 'osteoporosis', 'acid reflux', 'gastritis'
  ];
  
  conditionKeywords.forEach(condition => {
    if (lowerText.includes(condition)) {
      conditions.push(condition);
    }
  });
  
  // Extract lab values
  const labValues = {
    glucose: extractLabValue(text, ['glucose', 'blood sugar', 'blood glucose']),
    cholesterol: extractLabValue(text, ['cholesterol', 'total cholesterol']),
    hdl: extractLabValue(text, ['hdl', 'good cholesterol']),
    ldl: extractLabValue(text, ['ldl', 'bad cholesterol']),
    hemoglobin: extractLabValue(text, ['hemoglobin', 'hb', 'hgb']),
    vitaminD: extractLabValue(text, ['vitamin d', '25-oh vitamin d']),
    bloodPressure: extractBloodPressure(text),
    bmi: extractLabValue(text, ['bmi', 'body mass index'])
  };
  
  return {
    conditions,
    labValues,
    rawText: text
  };
}

/**
 * Extract numeric lab values from text
 */
function extractLabValue(text, keywords) {
  const lowerText = text.toLowerCase();
  for (const keyword of keywords) {
    const regex = new RegExp(`${keyword}[\\s:]*([0-9]+(?:\\.[0-9]+)?)`, 'gi');
    const match = regex.exec(lowerText);
    if (match && match[1]) {
      return parseFloat(match[1]);
    }
  }
  return null;
}

/**
 * Extract blood pressure values
 */
function extractBloodPressure(text) {
  const bpRegex = /blood\s*pressure[:\s]*(\d+)\s*\/\s*(\d+)/gi;
  const match = bpRegex.exec(text.toLowerCase());
  if (match && match[1] && match[2]) {
    return {
      systolic: parseInt(match[1]),
      diastolic: parseInt(match[2])
    };
  }
  return null;
}

/**
 * Generate diet plan based on medical conditions and lab values
 */
function generateDietPlan(analysis) {
  const { conditions, labValues } = analysis;
  const dietPlan = {
    breakfast: '',
    lunch: '',
    dinner: '',
    snacks: '',
    notes: ''
  };
  
  let recommendations = [];
  
  // Diabetes recommendations
  if (conditions.some(c => c.includes('diabetes'))) {
    dietPlan.breakfast = 'Oatmeal with berries and nuts, or whole grain toast with eggs';
    dietPlan.lunch = 'Grilled chicken or fish with quinoa and steamed vegetables';
    dietPlan.dinner = 'Baked salmon with brown rice and green leafy vegetables';
    dietPlan.snacks = 'Greek yogurt, apple slices, almonds';
    recommendations.push('Focus on low glycemic index foods. Avoid refined sugars and processed foods.');
  }
  
  // High blood pressure recommendations
  if (conditions.some(c => c.includes('blood pressure') || c.includes('hypertension'))) {
    if (!dietPlan.breakfast) {
      dietPlan.breakfast = 'Whole grain cereal with low-fat milk, banana';
    }
    if (!dietPlan.lunch) {
      dietPlan.lunch = 'Salad with lean protein, olive oil dressing';
    }
    if (!dietPlan.dinner) {
      dietPlan.dinner = 'Grilled chicken with sweet potatoes and broccoli';
    }
    if (!dietPlan.snacks) {
      dietPlan.snacks = 'Fresh fruits, unsalted nuts';
    }
    recommendations.push('Reduce sodium intake. Include potassium-rich foods like bananas, spinach, and avocados.');
  }
  
  // High cholesterol recommendations
  if (conditions.some(c => c.includes('cholesterol')) || (labValues.cholesterol && labValues.cholesterol > 200)) {
    if (!dietPlan.breakfast) {
      dietPlan.breakfast = 'Oatmeal with fruits and walnuts';
    }
    if (!dietPlan.lunch) {
      dietPlan.lunch = 'Mediterranean salad with olive oil, whole grains';
    }
    if (!dietPlan.dinner) {
      dietPlan.dinner = 'Baked fish with vegetables, whole grain pasta';
    }
    if (!dietPlan.snacks) {
      dietPlan.snacks = 'Nuts, fruits, whole grain crackers';
    }
    recommendations.push('Limit saturated fats. Include omega-3 rich foods like fish, flaxseeds.');
  }
  
  // Vitamin D deficiency
  if (conditions.some(c => c.includes('vitamin d')) || (labValues.vitaminD && labValues.vitaminD < 30)) {
    recommendations.push('Include vitamin D rich foods: fatty fish, fortified milk, egg yolks. Consider supplements and moderate sun exposure.');
  }
  
  // Anemia / Iron deficiency
  if (conditions.some(c => c.includes('anemia') || c.includes('iron'))) {
    recommendations.push('Include iron-rich foods: lean meats, spinach, legumes, fortified cereals. Pair with vitamin C for better absorption.');
  }
  
  // Obesity / Overweight
  if (conditions.some(c => c.includes('obesity') || c.includes('overweight'))) {
    recommendations.push('Focus on portion control and balanced meals. Include plenty of vegetables and lean proteins.');
  }
  
  // Default healthy diet if no specific conditions
  if (!dietPlan.breakfast) {
    dietPlan.breakfast = 'Whole grain toast with avocado and eggs, fresh fruit';
    dietPlan.lunch = 'Grilled chicken salad with mixed vegetables, olive oil dressing';
    dietPlan.dinner = 'Baked fish with quinoa and roasted vegetables';
    dietPlan.snacks = 'Greek yogurt, mixed nuts, fresh fruits';
    recommendations.push('Maintain a balanced diet with plenty of fruits, vegetables, whole grains, and lean proteins.');
  }
  
  dietPlan.notes = recommendations.join(' ');
  
  return dietPlan;
}

/**
 * Generate exercise recommendations based on medical conditions
 */
function generateExercisePlan(analysis) {
  const { conditions, labValues } = analysis;
  const exercises = [];
  
  // General light exercises for all patients
  exercises.push({
    name: 'Walking',
    duration: '20-30 minutes',
    frequency: 'Daily or 5-6 times per week',
    description: 'Brisk walking is a gentle cardio exercise suitable for most patients.'
  });
  
  exercises.push({
    name: 'Stretching',
    duration: '10-15 minutes',
    frequency: 'Daily',
    description: 'Gentle stretching improves flexibility and reduces muscle stiffness.'
  });
  
  // Diabetes-specific
  if (conditions.some(c => c.includes('diabetes'))) {
    exercises.push({
      name: 'Aerobic Exercises',
      duration: '30 minutes',
      frequency: '5 times per week',
      description: 'Moderate-intensity aerobic activities like cycling or swimming help manage blood sugar levels.'
    });
  }
  
  // High blood pressure
  if (conditions.some(c => c.includes('blood pressure') || c.includes('hypertension'))) {
    exercises.push({
      name: 'Yoga or Tai Chi',
      duration: '20-30 minutes',
      frequency: '3-4 times per week',
      description: 'Mind-body exercises can help lower blood pressure and reduce stress.'
    });
  }
  
  // Arthritis
  if (conditions.some(c => c.includes('arthritis'))) {
    exercises.push({
      name: 'Water Exercises',
      duration: '30 minutes',
      frequency: '3-4 times per week',
      description: 'Swimming or water aerobics provide low-impact movement for joint health.'
    });
    exercises.push({
      name: 'Range of Motion Exercises',
      duration: '15 minutes',
      frequency: 'Daily',
      description: 'Gentle movements to maintain joint flexibility without causing pain.'
    });
  }
  
  // Obesity / Overweight
  if (conditions.some(c => c.includes('obesity') || c.includes('overweight'))) {
    exercises.push({
      name: 'Low-Impact Cardio',
      duration: '30-45 minutes',
      frequency: '5-6 times per week',
      description: 'Elliptical trainer or stationary cycling for calorie burning without joint stress.'
    });
  }
  
  // Heart disease
  if (conditions.some(c => c.includes('heart'))) {
    exercises.push({
      name: 'Light Cardiovascular Exercise',
      duration: '20-30 minutes',
      frequency: '3-5 times per week (as approved by doctor)',
      description: 'Moderate-paced walking or cycling under medical supervision.'
    });
  }
  
  // Default light exercises
  if (exercises.length === 2) {
    exercises.push({
      name: 'Light Strength Training',
      duration: '15-20 minutes',
      frequency: '2-3 times per week',
      description: 'Light resistance exercises with body weight or light weights to maintain muscle mass.'
    });
  }
  
  return exercises;
}

/**
 * Generate general recommendations
 */
function generateRecommendations(analysis) {
  const { conditions, labValues } = analysis;
  const recommendations = [];
  
  if (conditions.length > 0) {
    recommendations.push(`Based on your medical report, we detected: ${conditions.join(', ')}.`);
  }
  
  if (labValues.bloodPressure) {
    const { systolic, diastolic } = labValues.bloodPressure;
    if (systolic > 130 || diastolic > 80) {
      recommendations.push('Your blood pressure readings suggest monitoring. Consult with your doctor regularly.');
    }
  }
  
  if (labValues.cholesterol && labValues.cholesterol > 200) {
    recommendations.push('Consider heart-healthy lifestyle changes to manage cholesterol levels.');
  }
  
  if (labValues.glucose && labValues.glucose > 100) {
    recommendations.push('Monitor blood sugar levels and maintain a balanced diet.');
  }
  
  recommendations.push('Always consult with your healthcare provider before making significant dietary or exercise changes.');
  recommendations.push('Stay hydrated by drinking 8-10 glasses of water daily.');
  recommendations.push('Get adequate sleep (7-9 hours per night) for optimal health.');
  
  return recommendations.join(' ');
}

/**
 * Main function to analyze PDF and generate suggestions
 */
async function analyzeMedicalPDF(filePath) {
  try {
    // Verify file exists
    if (!fs.existsSync(filePath)) {
      throw new Error('PDF file not found at path: ' + filePath);
    }

    // Extract text from PDF
    const text = await extractTextFromPDF(filePath);
    
    if (!text || text.trim().length === 0) {
      console.warn('PDF extracted but contains no text. Using default suggestions.');
      // Return default suggestions if PDF has no text
      return {
        analysis: { conditions: [], labValues: {}, rawText: '' },
        suggestions: {
          dietPlan: {
            breakfast: 'Whole grain toast with avocado and eggs, fresh fruit',
            lunch: 'Grilled chicken salad with mixed vegetables',
            dinner: 'Baked fish with quinoa and roasted vegetables',
            snacks: 'Greek yogurt, mixed nuts, fresh fruits',
            notes: 'Please consult with your doctor for personalized recommendations based on your medical report.'
          },
          exercises: [{
            name: 'Walking',
            duration: '20-30 minutes',
            frequency: 'Daily',
            description: 'Brisk walking is a gentle cardio exercise suitable for most patients.'
          }],
          generalRecommendations: 'Maintain a balanced diet and regular light exercise. Always consult with your healthcare provider for personalized recommendations.',
          analysisDate: new Date()
        }
      };
    }
    
    // Analyze the report
    const analysis = analyzeMedicalReport(text);
    
    // Generate diet plan
    const dietPlan = generateDietPlan(analysis);
    
    // Generate exercise plan
    const exercises = generateExercisePlan(analysis);
    
    // Generate general recommendations
    const generalRecommendations = generateRecommendations(analysis);
    
    return {
      analysis,
      suggestions: {
        dietPlan,
        exercises,
        generalRecommendations,
        analysisDate: new Date()
      }
    };
  } catch (error) {
    console.error('Error analyzing medical PDF:', error);
    console.error('Error stack:', error.stack);
    // Re-throw with more context
    throw new Error('Failed to analyze PDF: ' + (error.message || 'Unknown error'));
  }
}

module.exports = {
  analyzeMedicalPDF,
  extractTextFromPDF,
  analyzeMedicalReport,
  generateDietPlan,
  generateExercisePlan,
  generateRecommendations
};
