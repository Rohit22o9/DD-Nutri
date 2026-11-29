export type MealSlotId = 'morning_elixir' | 'breakfast' | 'lunch' | 'evening_snack' | 'dinner';

export interface MacroBreakdown {
  calories: number;
  protein: number; // in grams
  carbs: number; // in grams
  fats: number; // in grams
  fiber: number; // in grams
}

export interface MealOption {
  id: string;
  name: string;
  description: string;
  portion: string; // e.g. "200g (2 pieces)"
  grams: number;
  macros: MacroBreakdown;
  clinicalNotes: string; // e.g. "Low glycemic index, rich in prebiotic fiber"
  isDefault: boolean;
  imageUrl?: string;
  prepTimeMinutes?: number;
  tags?: string[];
}

export interface MealSlot {
  id: MealSlotId;
  title: string;
  slotIcon: string; // icon name e.g. "sunny", "restaurant", "cafe", "moon"
  timeWindow: string; // e.g. "08:00 AM - 09:00 AM"
  status: 'upcoming' | 'ready' | 'logged' | 'reviewed';
  selectedOption: MealOption;
  alternatives: MealOption[];
  consumed?: {
    percentage: 25 | 50 | 75 | 100;
    photoUri?: string;
    loggedAt: string;
    notes?: string;
  };
  dietitianRemark?: {
    text: string;
    reviewedAt: string;
    status: 'compliant' | 'minor_adjustment' | 'action_needed';
    reviewerName: string;
  };
}

export interface PatientProfile {
  id: string;
  name: string;
  role?: 'patient' | 'nutritionist';
  age: number;
  gender: string;
  bloodGroup: string;
  planDuration: string;
  targetCondition: 'Diabetic Friendly' | 'Cardio-Protective' | 'Weight Loss & High Protein' | 'PCOD / PCOS';
  cuisinePreference: 'North Indian Home-Style' | 'South Indian Traditional' | 'Pan-Indian Balanced' | 'Eggetarian';
  assignedDietitian: {
    name: string;
    qualification: string;
    avatarUrl?: string;
    consultationHours: string;
  };
  dailyTargets: {
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatsGrams: number;
    fiberGrams: number;
    waterGlasses: number; // each glass = 250ml
  };
  vitals: {
    fastingGlucoseMgDl: number;
    glucoseStatus: 'Optimal' | 'Borderline' | 'Elevated';
    bloodPressure: string;
    bpStatus: 'Normal' | 'Elevated';
    currentWeightKg: number;
    targetWeightKg: number;
    startingWeightKg: number;
  };
}

export interface DietitianFeedbackItem {
  id: string;
  mealSlotTitle: string;
  timestamp: string;
  message: string;
  sentiment: 'positive' | 'guidance' | 'caution';
  dietitianName: string;
  nextMealGuidance: string;
  mealPhotoUri?: string;
  audioNoteDuration?: string;
}

export interface PlateDiaryEntry {
  id: string;
  slotId: MealSlotId;
  slotTitle: string;
  foodName: string;
  imageUri: string;
  consumedPercentage: number;
  cookingOil: string;
  saltLevel: 'Low' | 'Medium' | 'Standard';
  patientNote: string;
  loggedAt: string;
  reviewed: boolean;
  dietitianRemark?: string;
}

export interface ManagedPatient {
  id: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  condition: string;
  planDuration: string;
  mealsCompleted: number;
  totalMeals: number;
  complianceRate: number; // percentage
  status: 'compliant' | 'review_needed' | 'critical';
  lastLoggedAt: string;
  vitals: {
    fastingGlucoseMgDl?: number;
    glucoseStatus?: 'Optimal' | 'Borderline' | 'Elevated';
    bloodPressure?: string;
    currentWeightKg: number;
    targetWeightKg: number;
  };
  todayPlates: PlateDiaryEntry[];
  clinicalPrescriptionNotes?: string;
}

export interface NutritionistDashboardData {
  nutritionist: {
    id: string;
    name: string;
    qualification: string;
    avatarUrl?: string;
    totalActivePatients: number;
    pendingReviewsCount: number;
    todayAdherenceRate: number;
  };
  weeklyCompliance: {
    day: string;
    rate: number; // e.g. 92%
    mealsLogged: number;
  }[];
  conditionDistribution: {
    condition: string;
    patientCount: number;
    color: string;
    percentage: number;
  }[];
  glucoseTrends: {
    week: string;
    avgGlucose: number;
  }[];
  patients: ManagedPatient[];
}

