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
}

export interface MealSlot {
  id: MealSlotId;
  title: string;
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
  age: number;
  gender: string;
  targetCondition: 'Diabetic Friendly' | 'Cardio-Protective' | 'Weight Loss & High Protein' | 'PCOD / PCOS';
  cuisinePreference: 'North Indian Home-Style' | 'South Indian Traditional' | 'Pan-Indian Balanced' | 'Eggetarian';
  assignedDietitian: {
    name: string;
    qualification: string;
    avatarUrl?: string;
  };
  dailyTargets: {
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatsGrams: number;
    fiberGrams: number;
    waterGlasses: number; // each glass = 250ml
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
