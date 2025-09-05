// User and Authentication Types
export interface User {
  id: string;
  email: string;
  postcode: string;
  age: number;
  gender: 'male' | 'female';
  race?: 'white' | 'african_american' | 'other';
  height: number; // cm
  weight: number; // kg
  createdAt: string;
  healthGoals: string[];
  riskProfile?: CVDRiskProfile; // Legacy
  ascvdRiskProfile?: ASCVDRiskProfile;
}

export interface AuthState {
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

// Health Data Types - ASCVD Risk Profile
export interface ASCVDRiskProfile {
  id: string;
  userId: string;
  tenYearRisk: number;
  lifetimeRisk?: number;
  riskCategory: 'low' | 'borderline' | 'intermediate' | 'high';
  riskAge?: number;
  
  // Risk factors
  age: number;
  gender: 'male' | 'female';
  race: 'white' | 'african_american' | 'other';
  totalCholesterol: number;
  hdlCholesterol: number;
  ldlCholesterol?: number;
  systolicBP: number;
  diastolicBP: number;
  hypertensionTreatment: boolean;
  diabetic: boolean;
  smoker: boolean;
  
  // Risk enhancers
  familyHistory?: boolean;
  chronicKidneyDisease?: boolean;
  inflammatoryDisease?: boolean;
  prematureMenopause?: boolean;
  triglycerides?: number;
  lipoproteinA?: number;
  hscrp?: number;
  cac?: number;
  abi?: number;
  
  // Results
  calculatedAt: string;
  recommendations: {
    lifestyle: string[];
    statin: 'none' | 'moderate' | 'high';
    aspirin: boolean;
    bloodPressure: string;
    followUp: string;
  };
  riskEnhancers: string[];
}

// Legacy type for backward compatibility
export interface CVDRiskProfile extends Omit<ASCVDRiskProfile, 'tenYearRisk' | 'riskCategory'> {
  riskScore: number;
  smokingStatus: 'never' | 'former' | 'current';
  diabetesStatus: boolean;
}

export interface HealthMetric {
  id: string;
  userId: string;
  type: 'steps' | 'sleep' | 'weight' | 'blood_pressure' | 'heart_rate' | 'hydration';
  value: number;
  timestamp: string;
  notes?: string;
  goalValue?: number;
  unit: string;
  systolicBP?: number; // For blood pressure metrics
  diastolicBP?: number; // For blood pressure metrics
}

export interface HealthGoal {
  id: string;
  userId: string;
  type: 'steps' | 'sleep' | 'weight' | 'hydration' | 'exercise';
  targetValue: number;
  unit: string;
  currentStreak: number;
  bestStreak: number;
  createdAt: string;
  isActive: boolean;
}

// Medication Types
export interface Medication {
  id: string;
  userId: string;
  name: string;
  dosage: string;
  frequency: string;
  reminderTimes: string[];
  notes?: string;
  photoUri?: string;
  createdAt: string;
  adherenceLog: AdherenceEntry[];
  isActive: boolean;
}

export interface AdherenceEntry {
  id: string;
  medicationId: string;
  scheduledTime: string;
  takenTime?: string;
  status: 'taken' | 'missed' | 'skipped';
  notes?: string;
}

export interface MedicationReminder {
  id: string;
  medicationId: string;
  medicationName: string;
  scheduledTime: string;
  status: 'pending' | 'completed' | 'missed';
}

// Business Directory Types
export interface Business {
  id: string;
  name: string;
  category: string;
  description: string;
  address: string;
  postcode: string;
  phone?: string;
  email?: string;
  website?: string;
  operatingHours: {
    [key: string]: { open: string; close: string; closed: boolean };
  };
  rating: number;
  reviewCount: number;
  distance?: number;
  contactClicks: number;
  verified: boolean;
  amenities: string[];
}

export interface BusinessCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  businessCount: number;
}

// Health Insights Types
export interface HealthTip {
  id: string;
  title: string;
  content: string;
  category: 'nutrition' | 'exercise' | 'medication' | 'general' | 'heart_health';
  riskLevel?: 'low' | 'moderate' | 'high';
  priority: number;
  imageUrl?: string;
  readingTime: number; // minutes
}

export interface WeeklyInsight {
  id: string;
  userId: string;
  weekStart: string;
  weekEnd: string;
  summary: string;
  trends: {
    metric: string;
    change: number;
    direction: 'up' | 'down' | 'stable';
    interpretation: string;
  }[];
  recommendations: string[];
  achievements: string[];
  score: number; // Overall health score for the week
}

// Chart and Analytics Types
export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

export interface HealthMetricChart {
  type: 'steps' | 'sleep' | 'weight' | 'blood_pressure' | 'heart_rate' | 'hydration';
  data: ChartDataPoint[];
  period: 'week' | 'month' | 'quarter';
  goal?: number;
  unit: string;
  trend: 'improving' | 'declining' | 'stable';
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  email: string;
  password: string;
  confirmPassword: string;
  postcode: string;
  acceptTerms: boolean;
  acceptPrivacy: boolean;
}

export interface ProfileForm {
  age: number;
  gender: 'male' | 'female';
  height: number;
  weight: number;
}

export interface ASCVDAssessmentForm {
  // Demographics
  age: number;
  gender: 'male' | 'female';
  race: 'white' | 'african_american' | 'other';
  
  // Laboratory values
  totalCholesterol: number;
  hdlCholesterol: number;
  ldlCholesterol?: number;
  triglycerides?: number;
  
  // Blood pressure
  systolicBP: number;
  diastolicBP: number;
  hypertensionTreatment: boolean;
  
  // Risk factors
  diabetic: boolean;
  smoker: boolean;
  familyHistory?: boolean;
  
  // Risk enhancers
  chronicKidneyDisease?: boolean;
  inflammatoryDisease?: boolean;
  prematureMenopause?: boolean;
  lipoproteinA?: number;
  hscrp?: number;
  cac?: number;
  abi?: number;
}

// Legacy form type for backward compatibility
export interface CVDAssessmentForm {
  systolicBP: number;
  diastolicBP: number;
  totalCholesterol: number;
  hdlCholesterol: number;
  smokingStatus: 'never' | 'former' | 'current';
  familyHistory: boolean;
  diabetesStatus: boolean;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Theme and UI Types
export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  accent: string;
  success: string;
  warning: string;
  error: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  riskLow: string;
  riskModerate: string;
  riskHigh: string;
}

// Navigation Types
export interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  requiresAuth: boolean;
  badge?: number;
}

// State Types
export interface RootState {
  auth: AuthState;
  health: HealthState;
  medication: MedicationState;
  business: BusinessState;
  ui: UIState;
}

export interface HealthState {
  metrics: HealthMetric[];
  ascvdRiskProfile: ASCVDRiskProfile | null;
  cvdRiskProfile: CVDRiskProfile | null; // Legacy support
  ascvdHistory: ASCVDRiskProfile[];
  goals: HealthGoal[];
  weeklyInsights: WeeklyInsight[];
  healthTips: HealthTip[];
  loading: boolean;
  error: string | null;
}

export interface MedicationState {
  medications: Medication[];
  reminders: MedicationReminder[];
  adherenceStats: {
    daily: number;
    weekly: number;
    monthly: number;
  };
  upcomingReminders: MedicationReminder[];
  loading: boolean;
  error: string | null;
}

export interface BusinessState {
  businesses: Business[];
  filteredBusinesses: Business[];
  favoriteBusinesses: Business[];
  categories: BusinessCategory[];
  searchQuery: string;
  selectedCategory: string | null;
  sortBy: 'distance' | 'rating' | 'name';
  loading: boolean;
  error: string | null;
}

export interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark';
  notifications: Notification[];
  loading: {
    global: boolean;
    auth: boolean;
    health: boolean;
    medication: boolean;
    business: boolean;
  };
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

// Utility Types
export type LoadingState = 'idle' | 'loading' | 'succeeded' | 'failed';

export type SortOrder = 'asc' | 'desc';

export interface DateRange {
  start: string;
  end: string;
}

export interface FilterOptions {
  dateRange?: DateRange;
  categories?: string[];
  minRating?: number;
  maxDistance?: number;
}

// Constants
export const HEALTH_GOALS = [
  'weight_management',
  'heart_health', 
  'blood_pressure',
  'medication_adherence',
  'fitness',
  'sleep',
  'stress_management',
  'nutrition'
] as const;

export const LONDON_BOROUGHS = [
  'Barking and Dagenham', 'Barnet', 'Bexley', 'Brent', 'Bromley',
  'Camden', 'Croydon', 'Ealing', 'Enfield', 'Greenwich',
  'Hackney', 'Hammersmith and Fulham', 'Haringey', 'Harrow', 'Havering',
  'Hillingdon', 'Hounslow', 'Islington', 'Kensington and Chelsea', 'Kingston upon Thames',
  'Lambeth', 'Lewisham', 'Merton', 'Newham', 'Redbridge',
  'Richmond upon Thames', 'Southwark', 'Sutton', 'Tower Hamlets', 'Waltham Forest',
  'Wandsworth', 'Westminster', 'City of London'
] as const;

export const BUSINESS_CATEGORIES = [
  'gyms', 'nutritionists', 'yoga_studios', 'pharmacies', 
  'physiotherapy', 'mental_health', 'medical_centres', 'dentists'
] as const;