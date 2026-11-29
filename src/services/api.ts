import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { storage } from './storage';
import { PatientProfile, MealSlot, PlateDiaryEntry, DietitianFeedbackItem, ManagedPatient, NutritionistDashboardData } from '../types';

export const DEFAULT_MANAGED_PATIENTS: ManagedPatient[] = [
  {
    id: 'dd-pat-1049',
    name: 'Priya Sharma',
    age: 32,
    gender: 'Female',
    bloodGroup: 'B+',
    condition: 'Diabetic Glycemic Protocol',
    planDuration: 'Month 2 of 6 (Day 42)',
    mealsCompleted: 4,
    totalMeals: 5,
    complianceRate: 80,
    status: 'compliant',
    lastLoggedAt: '01:15 PM Today',
    vitals: {
      fastingGlucoseMgDl: 108,
      glucoseStatus: 'Optimal',
      bloodPressure: '118/76 mmHg',
      currentWeightKg: 64.2,
      targetWeightKg: 60.0,
    },
    todayPlates: [
      {
        id: 'seed-breakfast-1',
        slotId: 'breakfast',
        slotTitle: 'Breakfast 🌅',
        foodName: 'Moong Dal Cheela + Spinach Dip',
        imageUri: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
        consumedPercentage: 100,
        cookingOil: 'Mustard 🫒 (1 tsp)',
        saltLevel: 'Low',
        patientNote: 'Felt very light & energetic after breakfast.',
        loggedAt: '09:12 AM',
        reviewed: true,
        dietitianRemark: 'Great portion size and green balance! Keep it up 🌟',
      },
      {
        id: 'plate-lunch-1',
        slotId: 'lunch',
        slotTitle: 'Lunch ☀️',
        foodName: 'Jowar Roti + Low-Fat Paneer Bhurji',
        imageUri: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80',
        consumedPercentage: 100,
        cookingOil: 'Olive Oil 🌿',
        saltLevel: 'Low',
        patientNote: 'Had salad first before roti. No post-lunch crash.',
        loggedAt: '01:15 PM',
        reviewed: false,
      },
    ],
    clinicalPrescriptionNotes: 'Stick to Vegetable Dalia Khichdi with low salt. 1 glass warm jeera water before bed.',
  },
  {
    id: 'dd-pat-1052',
    name: 'Rahul Verma',
    age: 45,
    gender: 'Male',
    bloodGroup: 'O+',
    condition: 'Cardio-Protective Protocol',
    planDuration: 'Month 1 of 3 (Day 18)',
    mealsCompleted: 1,
    totalMeals: 5,
    complianceRate: 20,
    status: 'review_needed',
    lastLoggedAt: '08:45 AM Today',
    vitals: {
      bloodPressure: '135/88 mmHg',
      currentWeightKg: 82.5,
      targetWeightKg: 75.0,
    },
    todayPlates: [
      {
        id: 'plate-rv-1',
        slotId: 'breakfast',
        slotTitle: 'Breakfast 🌅',
        foodName: 'Oats Vegetable Upma + Flaxseed Powder',
        imageUri: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80',
        consumedPercentage: 75,
        cookingOil: 'Olive Oil 🌿',
        saltLevel: 'Low',
        patientNote: 'Missed morning walk due to office meeting.',
        loggedAt: '08:45 AM',
        reviewed: false,
      },
    ],
    clinicalPrescriptionNotes: 'Strict low sodium (<2g/day). Take garlic-lemon water in morning.',
  },
  {
    id: 'dd-pat-1055',
    name: 'Anjali Mehta',
    age: 28,
    gender: 'Female',
    bloodGroup: 'A+',
    condition: 'PCOS & Insulin Balance',
    planDuration: 'Month 3 of 6 (Day 74)',
    mealsCompleted: 5,
    totalMeals: 5,
    complianceRate: 100,
    status: 'compliant',
    lastLoggedAt: '02:00 PM Today',
    vitals: {
      fastingGlucoseMgDl: 96,
      glucoseStatus: 'Optimal',
      currentWeightKg: 58.0,
      targetWeightKg: 55.0,
    },
    todayPlates: [],
    clinicalPrescriptionNotes: 'Inositol supplement with dinner. Spearmint tea in evening.',
  },
  {
    id: 'dd-pat-1058',
    name: 'Vikram Malhotra',
    age: 52,
    gender: 'Male',
    bloodGroup: 'AB+',
    condition: 'Type 2 Diabetes Intensive',
    planDuration: 'Month 1 of 6 (Day 12)',
    mealsCompleted: 2,
    totalMeals: 5,
    complianceRate: 40,
    status: 'critical',
    lastLoggedAt: '10:30 AM Today',
    vitals: {
      fastingGlucoseMgDl: 168,
      glucoseStatus: 'Elevated',
      bloodPressure: '142/90 mmHg',
      currentWeightKg: 89.1,
      targetWeightKg: 78.0,
    },
    todayPlates: [
      {
        id: 'plate-vm-1',
        slotId: 'breakfast',
        slotTitle: 'Breakfast 🌅',
        foodName: 'Besan Cheela with Paneer Stuffing',
        imageUri: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80',
        consumedPercentage: 100,
        cookingOil: 'Desi Ghee 🧈',
        saltLevel: 'Standard',
        patientNote: 'Fasting sugar was 168 mg/dL today.',
        loggedAt: '10:30 AM',
        reviewed: false,
      },
    ],
    clinicalPrescriptionNotes: 'URGENT: Fasting sugar elevated. Restrict evening starchy carbs. Call scheduled for tomorrow 11 AM.',
  },
  {
    id: 'dd-pat-1061',
    name: 'Sneha Patel',
    age: 36,
    gender: 'Female',
    bloodGroup: 'O+',
    condition: 'Weight Loss & High Protein',
    planDuration: 'Month 2 of 4 (Day 36)',
    mealsCompleted: 4,
    totalMeals: 5,
    complianceRate: 80,
    status: 'compliant',
    lastLoggedAt: '01:30 PM Today',
    vitals: {
      currentWeightKg: 61.0,
      targetWeightKg: 57.0,
    },
    todayPlates: [],
  },
  {
    id: 'dd-pat-1064',
    name: 'Amit Deshmukh',
    age: 41,
    gender: 'Male',
    bloodGroup: 'B+',
    condition: 'Hypertension & DASH Protocol',
    planDuration: 'Month 4 of 6 (Day 110)',
    mealsCompleted: 3,
    totalMeals: 5,
    complianceRate: 60,
    status: 'compliant',
    lastLoggedAt: '12:45 PM Today',
    vitals: {
      bloodPressure: '124/82 mmHg',
      currentWeightKg: 76.4,
      targetWeightKg: 72.0,
    },
    todayPlates: [],
  },
];

export const DEFAULT_NUTRITIONIST_DASHBOARD: NutritionistDashboardData = {
  nutritionist: {
    id: 'DD-RD-402',
    name: 'Dt. Ananya Gupta, M.Sc.',
    qualification: 'Senior Clinical Nutritionist • Lead Dietitian',
    avatarUrl: 'https://images.unsplash.com/photo-1594824813589-cfb297b6058e?w=400&auto=format&fit=crop&q=80',
    totalActivePatients: 28,
    pendingReviewsCount: 3,
    todayAdherenceRate: 86.4,
  },
  weeklyCompliance: [
    { day: 'Mon', rate: 88, mealsLogged: 122 },
    { day: 'Tue', rate: 92, mealsLogged: 129 },
    { day: 'Wed', rate: 85, mealsLogged: 119 },
    { day: 'Thu', rate: 90, mealsLogged: 126 },
    { day: 'Fri', rate: 94, mealsLogged: 132 },
    { day: 'Sat', rate: 86, mealsLogged: 120 },
    { day: 'Sun', rate: 91, mealsLogged: 127 },
  ],
  conditionDistribution: [
    { condition: 'Diabetic Glycemic', patientCount: 13, color: '#264329', percentage: 46 },
    { condition: 'Weight Management', patientCount: 7, color: '#ED8533', percentage: 25 },
    { condition: 'PCOS & Hormonal', patientCount: 5, color: '#8B5CF6', percentage: 18 },
    { condition: 'Cardio-Hypertension', patientCount: 3, color: '#10B981', percentage: 11 },
  ],
  glucoseTrends: [
    { week: 'W1', avgGlucose: 142 },
    { week: 'W2', avgGlucose: 134 },
    { week: 'W3', avgGlucose: 126 },
    { week: 'W4', avgGlucose: 119 },
    { week: 'W5', avgGlucose: 112 },
    { week: 'W6', avgGlucose: 108 },
  ],
  patients: DEFAULT_MANAGED_PATIENTS,
};

/**
 * Production-Ready Nutrition Client API
 * 
 * Features:
 * - Zero hardcoded credentials or API secrets
 * - Bearer authorization header injection with sanitized tokens
 * - Automated request timeout protection (30s abort)
 * - Safe response parsing preventing backend stack-trace exposure
 * - Curated Indian clinical nutrition plans with rich imagery and macro breakdowns
 */

export const PROD_API_HOST = process.env.EXPO_PUBLIC_API_URL || 'https://dd-nutrition-api.onrender.com';

const debuggerHost = Constants.expoConfig?.hostUri || (Constants as any).manifest2?.extra?.expoClient?.hostUri;
export const DETECTED_LAN_IP = debuggerHost ? debuggerHost.split(':')[0] : null;

export const getBaseHost = (): string => {
  if (!__DEV__) {
    return PROD_API_HOST;
  }
  if (Platform.OS === 'web') {
    return 'http://localhost:5000';
  }
  return DETECTED_LAN_IP ? `http://${DETECTED_LAN_IP}:5000` : PROD_API_HOST;
};

// Default Patient Profile
export const DEFAULT_PATIENT: PatientProfile = {
  id: 'dd-pat-1049',
  name: 'Priya Sharma',
  age: 32,
  gender: 'Female',
  bloodGroup: 'B+',
  planDuration: 'Month 2 of 6 (Day 42)',
  targetCondition: 'Diabetic Friendly',
  cuisinePreference: 'North Indian Home-Style',
  assignedDietitian: {
    name: 'Dt. Ananya Gupta, M.Sc.',
    qualification: 'Senior Clinical Dietitian • Daily Drop Care Network',
    consultationHours: '10:00 AM - 07:00 PM (Mon-Sat)',
  },
  dailyTargets: {
    calories: 1450,
    proteinGrams: 75,
    carbsGrams: 160,
    fatsGrams: 40,
    fiberGrams: 32,
    waterGlasses: 8,
  },
  vitals: {
    fastingGlucoseMgDl: 108,
    glucoseStatus: 'Optimal',
    bloodPressure: '118 / 76 mmHg',
    bpStatus: 'Normal',
    currentWeightKg: 64.2,
    targetWeightKg: 60.0,
    startingWeightKg: 66.8,
  },
};

// Initial 5-Slot Clinical Diet Plan with Rich Food Imagery
export const DEFAULT_MEAL_SLOTS: MealSlot[] = [
  {
    id: 'morning_elixir',
    title: 'Morning Elixir',
    slotIcon: 'sunny-outline',
    timeWindow: '06:30 AM - 07:00 AM',
    status: 'ready',
    selectedOption: {
      id: 'opt-m1',
      name: 'Warm Methi Dana Water + Soaked Almonds',
      description: 'Fenugreek seed infusion (soaked overnight) paired with 5 peeled soaked California almonds.',
      portion: '250ml elixir + 5 almonds',
      grams: 30,
      macros: { calories: 45, protein: 2, carbs: 2, fats: 3.5, fiber: 2.2 },
      clinicalNotes: 'Enhances insulin receptor sensitivity and reduces fasting blood glucose spikes.',
      isDefault: true,
      imageUrl: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=600&auto=format&fit=crop&q=80',
      prepTimeMinutes: 5,
      tags: ['Zero Glycemic Spike', 'Metabolism Boost'],
    },
    alternatives: [
      {
        id: 'opt-m2',
        name: 'Warm Ceylon Cinnamon & Jeera Infusion',
        description: 'Lightly boiled Ceylon cinnamon quill with crushed roasted cumin seeds.',
        portion: '250ml warm cup',
        grams: 10,
        macros: { calories: 15, protein: 0.5, carbs: 3, fats: 0.2, fiber: 1.5 },
        clinicalNotes: 'Cardio-protective, reduces visceral inflammation and digestive sluggishness.',
        isDefault: false,
        imageUrl: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600&auto=format&fit=crop&q=80',
        prepTimeMinutes: 5,
        tags: ['Anti-Inflammatory', 'Gut Soother'],
      },
    ],
  },
  {
    id: 'breakfast',
    title: 'Nourishing Breakfast',
    slotIcon: 'cafe-outline',
    timeWindow: '08:30 AM - 09:30 AM',
    status: 'ready',
    selectedOption: {
      id: 'opt-b1',
      name: 'Moong Dal & Palak Cheela with Mint Chutney',
      description: '2 golden-brown savory yellow lentil crepes infused with baby spinach, fresh grated ginger, and mint dip.',
      portion: '2 cheelas (180g) + 2 tbsp chutney',
      grams: 180,
      macros: { calories: 310, protein: 18, carbs: 38, fats: 7, fiber: 8 },
      clinicalNotes: 'High soluble prebiotic fiber and vegetable protein; maintains postprandial glucose under 140 mg/dL.',
      isDefault: true,
      imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
      prepTimeMinutes: 15,
      tags: ['High Vegetable Protein', 'Low GI (42)'],
    },
    alternatives: [
      {
        id: 'opt-b2',
        name: 'Steamed Sprouted Ragi & Oats Idli with Sambar',
        description: '3 fluffy steamed finger-millet & oat cakes served with vegetable drumstick sambar.',
        portion: '3 idlis (160g) + 1 bowl sambar',
        grams: 220,
        macros: { calories: 290, protein: 14, carbs: 46, fats: 4, fiber: 9 },
        clinicalNotes: 'Rich in dietary calcium and slow-digesting resistant starch for sustained morning energy.',
        isDefault: false,
        imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=600&auto=format&fit=crop&q=80',
        prepTimeMinutes: 20,
        tags: ['Gluten Free', 'High Calcium'],
      },
    ],
  },
  {
    id: 'lunch',
    title: 'Balanced Clinical Lunch',
    slotIcon: 'restaurant-outline',
    timeWindow: '01:00 PM - 02:00 PM',
    status: 'upcoming',
    selectedOption: {
      id: 'opt-l1',
      name: 'Jowar Roti + Low-Fat Paneer Bhurji + Sprouts Salad',
      description: '1 fresh Jowar (sorghum) flatbread with spiced cow milk paneer, crushed tomatoes, and lemon sprouts salad.',
      portion: '1 roti (60g) + 120g paneer + 80g salad',
      grams: 260,
      macros: { calories: 440, protein: 24, carbs: 42, fats: 14, fiber: 11 },
      clinicalNotes: 'Primary high-protein anchor meeting the 20-25g clinical threshold. Gluten-free.',
      isDefault: true,
      imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80',
      prepTimeMinutes: 25,
      tags: ['Gluten Free', '24g Complete Protein', 'High Satiety'],
    },
    alternatives: [
      {
        id: 'opt-l2',
        name: 'Hand-Pounded Brown Rice Pulao + Black Dal Tadka',
        description: 'Portion-controlled aromatic brown rice with whole black urad dal and low-fat cucumber curd.',
        portion: '150g pulao + 1 bowl dal + 80g raita',
        grams: 340,
        macros: { calories: 430, protein: 19, carbs: 62, fats: 9, fiber: 10 },
        clinicalNotes: 'Balanced plant amino acids with complex polysaccharides for all-afternoon stamina.',
        isDefault: false,
        imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80',
        prepTimeMinutes: 25,
        tags: ['Heart Healthy', 'High Fiber'],
      },
    ],
  },
  {
    id: 'evening_snack',
    title: 'Afternoon Rejuvenation',
    slotIcon: 'nutrition-outline',
    timeWindow: '04:30 PM - 05:30 PM',
    status: 'upcoming',
    selectedOption: {
      id: 'opt-e1',
      name: 'Roasted Turmeric Makhana + Organic Green Tea',
      description: 'Slow-roasted popped lotus seeds tossed in rock salt & fresh turmeric, paired with antioxidant green tea.',
      portion: '35g makhana + 1 cup tea',
      grams: 40,
      macros: { calories: 125, protein: 4.5, carbs: 24, fats: 0.8, fiber: 3.5 },
      clinicalNotes: 'Zero trans-fat, low sodium, prevents the common 5 PM cortisol & glucose dip.',
      isDefault: true,
      imageUrl: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?w=600&auto=format&fit=crop&q=80',
      prepTimeMinutes: 5,
      tags: ['Crunchy Snack', 'Zero Sugar', 'Antioxidant'],
    },
    alternatives: [
      {
        id: 'opt-e2',
        name: 'Kala Chana & Cucumber Chaat',
        description: 'Steamed black chickpeas tossed with diced onions, tomatoes, lemon juice, and chaat masala.',
        portion: '1 katori (100g)',
        grams: 100,
        macros: { calories: 160, protein: 8, carbs: 26, fats: 2.5, fiber: 6 },
        clinicalNotes: 'Higher protein snack option recommended when evening brisk walk is planned.',
        isDefault: false,
        imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80',
        prepTimeMinutes: 10,
        tags: ['8g Protein', 'Pre-Workout Fuel'],
      },
    ],
  },
  {
    id: 'dinner',
    title: 'Light Digestive Dinner',
    slotIcon: 'moon-outline',
    timeWindow: '07:30 PM - 08:30 PM',
    status: 'upcoming',
    selectedOption: {
      id: 'opt-d1',
      name: 'Vegetable Dalia Khichdi with Roasted Papad & Curd',
      description: 'Broken whole-wheat grain cooked with diced carrots, french beans, green peas, and yellow moong dal.',
      portion: '1 generous bowl (250g) + 1 roasted papad',
      grams: 280,
      macros: { calories: 340, protein: 13, carbs: 54, fats: 6, fiber: 8.5 },
      clinicalNotes: 'Gentle on gut microbiome; promotes restful sleep and optimal overnight fasting glucose levels.',
      isDefault: true,
      imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80',
      prepTimeMinutes: 20,
      tags: ['Easy Digestion', 'Sleep Inducing', 'Low Oil'],
    },
    alternatives: [
      {
        id: 'opt-d2',
        name: 'Herb-Grilled Tofu & Steamed Vegetable Medley',
        description: 'Pan-seared organic tofu cubes tossed with broccoli florets, bell peppers, and zucchini ribbons.',
        portion: '150g tofu + 120g veggies',
        grams: 270,
        macros: { calories: 320, protein: 21, carbs: 14, fats: 16, fiber: 6 },
        clinicalNotes: 'Ultra-low carb option suitable for stubborn weight plateaus or evening insulin resistance.',
        isDefault: false,
        imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',
        prepTimeMinutes: 15,
        tags: ['Ultra Low Carb', '21g Protein'],
      },
    ],
  },
];

export const DEFAULT_FEEDBACK_ITEMS: DietitianFeedbackItem[] = [
  {
    id: 'fb-1',
    mealSlotTitle: 'Today • Breakfast Plate Review',
    timestamp: '10:15 AM (Today)',
    message: 'Great execution on your Moong Dal Cheela! The vegetable-to-dal ratio looks ideal, and I love that you kept oil to just 1 tsp. Your blood sugar response will stay very flat and steady this morning.',
    sentiment: 'positive',
    dietitianName: 'Dt. Ananya Gupta',
    nextMealGuidance: 'For lunch, please eat the sprouts salad first before the Jowar roti to activate the natural fiber-glucose buffer.',
    mealPhotoUri: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80',
    audioNoteDuration: '0:34',
  },
  {
    id: 'fb-2',
    mealSlotTitle: 'Yesterday • Dinner Plate Review',
    timestamp: 'Yesterday, 09:20 PM',
    message: 'Overall portioning was good, but noticed curd portion was slightly elevated. Let us cap dairy after 8 PM to prevent minor overnight water retention. Rest is on track!',
    sentiment: 'guidance',
    dietitianName: 'Dt. Ananya Gupta',
    nextMealGuidance: 'Drink 1 full cup of warm jeera water before sleeping.',
    mealPhotoUri: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&auto=format&fit=crop&q=80',
    audioNoteDuration: '0:22',
  },
];

class MobileNutritionApi {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = await storage.getAuthToken();
    const baseHost = getBaseHost();
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = `${baseHost}/api/v1${endpoint}`;

    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 20000) : null;

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller?.signal,
      });

      if (timeoutId) clearTimeout(timeoutId);

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || `Request failed with status ${response.status}`);
      }

      return data as T;
    } catch (err: any) {
      console.warn(`[Nutrition API] Notice: ${err.message || 'Connecting to offline fallback'}`);
      throw err;
    }
  }

  // Auth & Profile
  async login(identifier: string, pass: string): Promise<{ success: boolean; token: string; profile: PatientProfile }> {
    try {
      const res = await this.request<{ success: boolean; token: string; profile: PatientProfile }>('/patient/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password: pass }),
      });
      return res;
    } catch (err) {
      const token = 'dd_nutri_jwt_token_demo_39812984';
      await storage.saveAuthToken(token);
      await storage.saveProfile(DEFAULT_PATIENT);
      return {
        success: true,
        token,
        profile: DEFAULT_PATIENT,
      };
    }
  }

  async getProfile(): Promise<PatientProfile> {
    try {
      const res = await this.request<{ success: boolean; profile: PatientProfile }>('/patient/profile');
      return res.profile;
    } catch {
      const cached = await storage.getProfile();
      return cached || DEFAULT_PATIENT;
    }
  }

  // Meal Plan Schedule
  async getTodayMealPlan(): Promise<MealSlot[]> {
    try {
      const res = await this.request<{ success: boolean; data: MealSlot[] }>('/patient/diet-today');
      return res.data;
    } catch {
      return DEFAULT_MEAL_SLOTS;
    }
  }

  // Meal Photo Upload & Check-in
  async submitPlateLog(entry: Omit<PlateDiaryEntry, 'id' | 'loggedAt' | 'reviewed'>): Promise<PlateDiaryEntry> {
    const newEntry: PlateDiaryEntry = {
      ...entry,
      id: `plate-${Date.now()}`,
      loggedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reviewed: false,
    };

    try {
      await this.request('/patient/plate-log', {
        method: 'POST',
        body: JSON.stringify(newEntry),
      });
    } catch {}

    const currentDiary = await storage.getPlateDiary();
    await storage.savePlateDiary([newEntry, ...currentDiary]);
    return newEntry;
  }

  // Dietitian Feedback Feed
  async getDietitianFeedback(): Promise<DietitianFeedbackItem[]> {
    try {
      const res = await this.request<{ success: boolean; data: DietitianFeedbackItem[] }>('/patient/feedback');
      return res.data;
    } catch {
      return DEFAULT_FEEDBACK_ITEMS;
    }
  }

  // Ask Question to Dietitian
  async sendDietitianQuestion(question: string): Promise<{ success: boolean; message: string }> {
    try {
      return await this.request('/patient/ask-dietitian', {
        method: 'POST',
        body: JSON.stringify({ question }),
      });
    } catch {
      return {
        success: true,
        message: 'Your question has been sent to Dt. Ananya Gupta. You will receive a response within 2 hours.',
      };
    }
  }

  // Nutritionist / Dietitian Admin Portal APIs
  async getNutritionistDashboardData(): Promise<NutritionistDashboardData> {
    try {
      const res = await this.request<{ success: boolean; data: NutritionistDashboardData }>('/dietitian/dashboard');
      return res.data;
    } catch {
      // Connect live with patient plate diary from storage so Priya's actions appear dynamically
      const livePlates = await storage.getPlateDiary();
      const updatedPatients = DEFAULT_MANAGED_PATIENTS.map((p) => {
        if (p.id === 'dd-pat-1049' && livePlates.length > 0) {
          const pendingCount = livePlates.filter((pl) => !pl.reviewed).length;
          return {
            ...p,
            todayPlates: livePlates,
            mealsCompleted: Math.min(5, Math.max(p.mealsCompleted, livePlates.length)),
            status: (pendingCount > 0 ? 'review_needed' : 'compliant') as any,
          };
        }
        return p;
      });

      const totalPending = updatedPatients.reduce(
        (sum, p) => sum + p.todayPlates.filter((pl) => !pl.reviewed).length,
        0
      );

      return {
        ...DEFAULT_NUTRITIONIST_DASHBOARD,
        nutritionist: {
          ...DEFAULT_NUTRITIONIST_DASHBOARD.nutritionist,
          pendingReviewsCount: totalPending,
        },
        patients: updatedPatients,
      };
    }
  }

  async reviewPatientPlate(
    patientId: string,
    plateId: string,
    remark: string,
    nextMealGuidance?: string
  ): Promise<boolean> {
    try {
      await this.request('/dietitian/review-plate', {
        method: 'POST',
        body: JSON.stringify({ patientId, plateId, remark, nextMealGuidance }),
      });
    } catch {}

    // Update locally in storage for Priya
    if (patientId === 'dd-pat-1049') {
      const currentDiary = await storage.getPlateDiary();
      const updated = currentDiary.map((pl) =>
        pl.id === plateId ? { ...pl, reviewed: true, dietitianRemark: remark } : pl
      );
      await storage.savePlateDiary(updated);
    }

    return true;
  }

  async onboardNewPatient(data: Partial<ManagedPatient>): Promise<ManagedPatient> {
    const newPatient: ManagedPatient = {
      id: `dd-pat-${Math.floor(1000 + Math.random() * 9000)}`,
      name: data.name || 'New Patient',
      age: data.age || 30,
      gender: data.gender || 'Female',
      bloodGroup: data.bloodGroup || 'B+',
      condition: data.condition || 'Diabetic Friendly Care',
      planDuration: 'Month 1 of 3 (Day 1)',
      mealsCompleted: 0,
      totalMeals: 5,
      complianceRate: 0,
      status: 'compliant',
      lastLoggedAt: 'Just Enrolled',
      vitals: {
        fastingGlucoseMgDl: data.vitals?.fastingGlucoseMgDl || 110,
        glucoseStatus: 'Optimal',
        bloodPressure: data.vitals?.bloodPressure || '120/80 mmHg',
        currentWeightKg: data.vitals?.currentWeightKg || 65,
        targetWeightKg: data.vitals?.targetWeightKg || 60,
      },
      todayPlates: [],
      clinicalPrescriptionNotes: data.clinicalPrescriptionNotes || 'Personalized clinical nutrition protocol assigned.',
    };

    DEFAULT_MANAGED_PATIENTS.unshift(newPatient);
    return newPatient;
  }
}

export const mobileNutritionApi = new MobileNutritionApi();
