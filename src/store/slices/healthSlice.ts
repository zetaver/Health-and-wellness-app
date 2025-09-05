import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { HealthState, HealthMetric, CVDRiskProfile, ASCVDRiskProfile, HealthGoal, WeeklyInsight, HealthTip, ASCVDAssessmentForm } from '@types/index';
import { calculateASCVDRisk, ASCVDRiskFactors } from '@utils/ascvdCalculator';

const initialState: HealthState = {
  metrics: [],
  ascvdRiskProfile: null,
  cvdRiskProfile: null,
  ascvdHistory: [],
  goals: [],
  weeklyInsights: [],
  healthTips: [],
  loading: false,
  error: null,
};

// Async thunk for calculating ASCVD risk
export const calculateASCVDRiskProfile = createAsyncThunk(
  'health/calculateASCVDRisk',
  async (assessmentData: ASCVDAssessmentForm & { userId: string }, { rejectWithValue }) => {
    try {
      // Simulate calculation delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Convert form data to risk factors
      const riskFactors: ASCVDRiskFactors = {
        age: assessmentData.age,
        gender: assessmentData.gender,
        race: assessmentData.race,
        totalCholesterol: assessmentData.totalCholesterol,
        hdlCholesterol: assessmentData.hdlCholesterol,
        ldlCholesterol: assessmentData.ldlCholesterol,
        systolicBP: assessmentData.systolicBP,
        diastolicBP: assessmentData.diastolicBP,
        hypertensionTreatment: assessmentData.hypertensionTreatment,
        diabetic: assessmentData.diabetic,
        smoker: assessmentData.smoker,
        familyHistory: assessmentData.familyHistory,
        chronicKidneyDisease: assessmentData.chronicKidneyDisease,
        inflammatoryDisease: assessmentData.inflammatoryDisease,
        prematureMenopause: assessmentData.prematureMenopause,
        triglycerides: assessmentData.triglycerides,
        lipoproteinA: assessmentData.lipoproteinA,
        hscrp: assessmentData.hscrp,
        cac: assessmentData.cac,
        abi: assessmentData.abi,
      };
      
      // Calculate ASCVD risk
      const result = calculateASCVDRisk(riskFactors);
      
      const riskProfile: ASCVDRiskProfile = {
        id: Math.random().toString(36).substr(2, 9),
        userId: assessmentData.userId,
        ...riskFactors,
        tenYearRisk: result.tenYearRisk,
        lifetimeRisk: result.lifetimeRisk,
        riskCategory: result.riskCategory,
        riskAge: result.riskAge,
        calculatedAt: new Date().toISOString(),
        recommendations: result.recommendations,
        riskEnhancers: result.riskEnhancers,
      };
      
      return riskProfile;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to calculate ASCVD risk');
    }
  }
);

// Legacy CVD risk calculation for backward compatibility
export const calculateCVDRisk = createAsyncThunk(
  'health/calculateCVDRisk',
  async (assessmentData: any, { rejectWithValue }) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const riskScore = calculateFraminghamRisk(assessmentData);
      
      const riskProfile: CVDRiskProfile = {
        id: Math.random().toString(36).substr(2, 9),
        userId: assessmentData.userId,
        riskScore,
        systolicBP: assessmentData.systolicBP,
        diastolicBP: assessmentData.diastolicBP,
        totalCholesterol: assessmentData.totalCholesterol,
        hdlCholesterol: assessmentData.hdlCholesterol,
        smokingStatus: assessmentData.smokingStatus,
        familyHistory: assessmentData.familyHistory,
        diabetesStatus: assessmentData.diabetesStatus,
        calculatedAt: new Date().toISOString(),
        recommendations: generateRecommendations(riskScore, assessmentData),
        age: assessmentData.age,
        gender: assessmentData.gender,
        race: assessmentData.race || 'other',
        ldlCholesterol: assessmentData.ldlCholesterol,
        hypertensionTreatment: assessmentData.hypertensionTreatment || false,
        diabetic: assessmentData.diabetesStatus,
        smoker: assessmentData.smokingStatus === 'current',
        tenYearRisk: riskScore,
        riskCategory: riskScore < 5 ? 'low' : riskScore < 10 ? 'borderline' : riskScore < 20 ? 'intermediate' : 'high',
        riskEnhancers: [],
      };
      
      return riskProfile;
    } catch (error) {
      return rejectWithValue('Failed to calculate CVD risk');
    }
  }
);

// Async thunk for generating weekly insights
export const generateWeeklyInsight = createAsyncThunk(
  'health/generateWeeklyInsight',
  async ({ userId, metrics }: { userId: string; metrics: HealthMetric[] }, { rejectWithValue }) => {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1); // Monday
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6); // Sunday
      
      // Analyze metrics for trends
      const trends = analyzeHealthTrends(metrics);
      
      const insight: WeeklyInsight = {
        id: Math.random().toString(36).substr(2, 9),
        userId,
        weekStart: weekStart.toISOString(),
        weekEnd: weekEnd.toISOString(),
        summary: generateWeeklySummary(trends),
        trends,
        recommendations: generateWeeklyRecommendations(trends),
        achievements: findAchievements(metrics),
        score: calculateHealthScore(trends),
      };
      
      return insight;
    } catch (error) {
      return rejectWithValue('Failed to generate weekly insight');
    }
  }
);

export const healthSlice = createSlice({
  name: 'health',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    
    // Health Metrics
    addMetric: (state, action: PayloadAction<HealthMetric>) => {
      state.metrics.push(action.payload);
      // Keep only last 90 days of metrics
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      state.metrics = state.metrics.filter(
        metric => new Date(metric.timestamp) > ninetyDaysAgo
      );
    },
    updateMetric: (state, action: PayloadAction<HealthMetric>) => {
      const index = state.metrics.findIndex(m => m.id === action.payload.id);
      if (index !== -1) {
        state.metrics[index] = action.payload;
      }
    },
    deleteMetric: (state, action: PayloadAction<string>) => {
      state.metrics = state.metrics.filter(m => m.id !== action.payload);
    },
    setMetrics: (state, action: PayloadAction<HealthMetric[]>) => {
      state.metrics = action.payload;
    },
    
    // CVD Risk Profile (Legacy)
    setCVDRiskProfile: (state, action: PayloadAction<CVDRiskProfile>) => {
      state.cvdRiskProfile = action.payload;
    },
    
    // ASCVD Risk Profile
    setASCVDRiskProfile: (state, action: PayloadAction<ASCVDRiskProfile>) => {
      state.ascvdRiskProfile = action.payload;
      // Add to history
      state.ascvdHistory.unshift(action.payload);
      // Keep only last 10 assessments
      state.ascvdHistory = state.ascvdHistory.slice(0, 10);
    },
    clearASCVDRiskProfile: (state) => {
      state.ascvdRiskProfile = null;
    },
    setASCVDHistory: (state, action: PayloadAction<ASCVDRiskProfile[]>) => {
      state.ascvdHistory = action.payload;
    },
    
    // Health Goals
    addGoal: (state, action: PayloadAction<HealthGoal>) => {
      state.goals.push(action.payload);
    },
    updateGoal: (state, action: PayloadAction<HealthGoal>) => {
      const index = state.goals.findIndex(g => g.id === action.payload.id);
      if (index !== -1) {
        state.goals[index] = action.payload;
      }
    },
    deleteGoal: (state, action: PayloadAction<string>) => {
      state.goals = state.goals.filter(g => g.id !== action.payload);
    },
    setGoals: (state, action: PayloadAction<HealthGoal[]>) => {
      state.goals = action.payload;
    },
    updateGoalStreak: (state, action: PayloadAction<{ goalId: string; streak: number }>) => {
      const goal = state.goals.find(g => g.id === action.payload.goalId);
      if (goal) {
        goal.currentStreak = action.payload.streak;
        if (action.payload.streak > goal.bestStreak) {
          goal.bestStreak = action.payload.streak;
        }
      }
    },
    
    // Weekly Insights
    addWeeklyInsight: (state, action: PayloadAction<WeeklyInsight>) => {
      state.weeklyInsights.unshift(action.payload);
      // Keep only last 12 weeks
      state.weeklyInsights = state.weeklyInsights.slice(0, 12);
    },
    setWeeklyInsights: (state, action: PayloadAction<WeeklyInsight[]>) => {
      state.weeklyInsights = action.payload;
    },
    
    // Health Tips
    setHealthTips: (state, action: PayloadAction<HealthTip[]>) => {
      state.healthTips = action.payload;
    },
    addHealthTip: (state, action: PayloadAction<HealthTip>) => {
      state.healthTips.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // ASCVD Risk Calculation
      .addCase(calculateASCVDRiskProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(calculateASCVDRiskProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.ascvdRiskProfile = action.payload;
        // Add to history
        state.ascvdHistory.unshift(action.payload);
        state.ascvdHistory = state.ascvdHistory.slice(0, 10);
      })
      .addCase(calculateASCVDRiskProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Legacy CVD Risk Calculation
      .addCase(calculateCVDRisk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(calculateCVDRisk.fulfilled, (state, action) => {
        state.loading = false;
        state.cvdRiskProfile = action.payload;
      })
      .addCase(calculateCVDRisk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Weekly Insights
      .addCase(generateWeeklyInsight.fulfilled, (state, action) => {
        state.weeklyInsights.unshift(action.payload);
        state.weeklyInsights = state.weeklyInsights.slice(0, 12);
      });
  },
});

// Helper functions for CVD risk calculation
function calculateFraminghamRisk(data: any): number {
  // Simplified Framingham Risk Score calculation
  let score = 0;
  const { age, gender, systolicBP, totalCholesterol, hdlCholesterol, smokingStatus, diabetesStatus } = data;

  // Age points
  if (gender === 'male') {
    if (age >= 30 && age < 35) score += -1;
    else if (age >= 35 && age < 40) score += 0;
    else if (age >= 40 && age < 45) score += 1;
    else if (age >= 45 && age < 50) score += 2;
    else if (age >= 50 && age < 55) score += 3;
    else if (age >= 55 && age < 60) score += 4;
    else if (age >= 60 && age < 65) score += 5;
    else if (age >= 65 && age < 70) score += 6;
    else if (age >= 70) score += 7;
  } else {
    if (age >= 30 && age < 35) score += -9;
    else if (age >= 35 && age < 40) score += -4;
    else if (age >= 40 && age < 45) score += 0;
    else if (age >= 45 && age < 50) score += 3;
    else if (age >= 50 && age < 55) score += 6;
    else if (age >= 55 && age < 60) score += 7;
    else if (age >= 60 && age < 65) score += 8;
    else if (age >= 65 && age < 70) score += 8;
    else if (age >= 70) score += 8;
  }

  // Cholesterol ratio
  const cholRatio = totalCholesterol / hdlCholesterol;
  if (cholRatio < 3.5) score += 0;
  else if (cholRatio < 4.5) score += 1;
  else if (cholRatio < 5.5) score += 2;
  else if (cholRatio < 6.5) score += 3;
  else score += 4;

  // Blood pressure
  if (systolicBP < 120) score += 0;
  else if (systolicBP < 130) score += 1;
  else if (systolicBP < 140) score += 2;
  else if (systolicBP < 160) score += 3;
  else score += 4;

  // Smoking
  if (smokingStatus === 'current') score += gender === 'male' ? 4 : 3;

  // Diabetes
  if (diabetesStatus) score += gender === 'male' ? 3 : 4;

  // Convert score to percentage
  const riskPercentages = [1, 1, 2, 2, 3, 4, 5, 7, 8, 10, 13, 16, 20, 25, 30];
  const index = Math.max(0, Math.min(score, riskPercentages.length - 1));
  
  return riskPercentages[index] || 1;
}

function generateRecommendations(riskScore: number, data: any): string[] {
  const recommendations = [];

  if (riskScore < 10) {
    recommendations.push('Maintain your current healthy lifestyle');
    recommendations.push('Continue regular physical activity');
    recommendations.push('Monitor blood pressure and cholesterol annually');
  } else if (riskScore < 20) {
    recommendations.push('Consider lifestyle modifications');
    recommendations.push('Increase physical activity to 150 minutes per week');
    recommendations.push('Follow a heart-healthy diet');
    recommendations.push('Monitor blood pressure and cholesterol every 6 months');
  } else {
    recommendations.push('Consult with your GP about cardiovascular risk');
    recommendations.push('Consider medication for blood pressure or cholesterol');
    recommendations.push('Implement intensive lifestyle changes');
    recommendations.push('Monitor cardiovascular health monthly');
  }

  if (data.smokingStatus === 'current') {
    recommendations.push('Quit smoking - this will significantly reduce your risk');
  }

  return recommendations;
}

function analyzeHealthTrends(metrics: HealthMetric[]): any[] {
  // Simple trend analysis - in production, use more sophisticated algorithms
  const metricTypes = ['steps', 'sleep', 'weight', 'blood_pressure', 'hydration'];
  
  return metricTypes.map(type => {
    const typeMetrics = metrics.filter(m => m.type === type);
    if (typeMetrics.length < 2) {
      return {
        metric: type,
        change: 0,
        direction: 'stable' as const,
        interpretation: 'Insufficient data for trend analysis',
      };
    }

    const recent = typeMetrics.slice(-7); // Last 7 entries
    const older = typeMetrics.slice(-14, -7); // Previous 7 entries
    
    const recentAvg = recent.reduce((sum, m) => sum + m.value, 0) / recent.length;
    const olderAvg = older.length ? older.reduce((sum, m) => sum + m.value, 0) / older.length : recentAvg;
    
    const change = ((recentAvg - olderAvg) / olderAvg) * 100;
    
    return {
      metric: type,
      change: Math.round(change * 10) / 10,
      direction: change > 5 ? 'up' : change < -5 ? 'down' : 'stable',
      interpretation: generateTrendInterpretation(type, change),
    };
  });
}

function generateTrendInterpretation(metric: string, change: number): string {
  const absChange = Math.abs(change);
  
  if (absChange < 5) return 'Stable levels maintained';
  
  switch (metric) {
    case 'steps':
      return change > 0 ? 'Great improvement in daily activity!' : 'Consider increasing daily movement';
    case 'sleep':
      return change > 0 ? 'Better sleep duration achieved' : 'Focus on improving sleep quality';
    case 'weight':
      return Math.abs(change) < 2 ? 'Healthy weight maintenance' : 'Significant weight change - consider consulting healthcare provider';
    default:
      return change > 0 ? 'Positive trend observed' : 'Declining trend - needs attention';
  }
}

function generateWeeklySummary(trends: any[]): string {
  const improvements = trends.filter(t => t.direction === 'up').length;
  const declines = trends.filter(t => t.direction === 'down').length;
  
  if (improvements > declines) {
    return 'Great week! You\'re making positive progress in multiple health areas.';
  } else if (declines > improvements) {
    return 'This week had some challenges. Focus on the areas that need attention.';
  } else {
    return 'Steady week with consistent health metrics maintained.';
  }
}

function generateWeeklyRecommendations(trends: any[]): string[] {
  const recommendations = [];
  
  trends.forEach(trend => {
    if (trend.direction === 'down') {
      switch (trend.metric) {
        case 'steps':
          recommendations.push('Try taking short walks throughout the day');
          break;
        case 'sleep':
          recommendations.push('Establish a consistent bedtime routine');
          break;
        case 'hydration':
          recommendations.push('Set hourly reminders to drink water');
          break;
      }
    }
  });
  
  if (recommendations.length === 0) {
    recommendations.push('Keep up the great work with your current routine!');
  }
  
  return recommendations.slice(0, 3); // Limit to top 3
}

function findAchievements(metrics: HealthMetric[]): string[] {
  const achievements = [];
  
  // Check for streaks, milestones, etc.
  const recentSteps = metrics
    .filter(m => m.type === 'steps')
    .slice(-7);
    
  if (recentSteps.length === 7 && recentSteps.every(m => m.value >= 10000)) {
    achievements.push('7-day streak of 10,000+ steps!');
  }
  
  return achievements;
}

function calculateHealthScore(trends: any[]): number {
  const positiveWeight = 20;
  const stableWeight = 15;
  const negativeWeight = 5;
  
  let score = 0;
  trends.forEach(trend => {
    switch (trend.direction) {
      case 'up':
        score += positiveWeight;
        break;
      case 'stable':
        score += stableWeight;
        break;
      case 'down':
        score += negativeWeight;
        break;
    }
  });
  
  return Math.min(100, Math.max(0, score));
}

export const {
  setLoading,
  setError,
  clearError,
  addMetric,
  updateMetric,
  deleteMetric,
  setMetrics,
  setCVDRiskProfile,
  setASCVDRiskProfile,
  clearASCVDRiskProfile,
  setASCVDHistory,
  addGoal,
  updateGoal,
  deleteGoal,
  setGoals,
  updateGoalStreak,
  addWeeklyInsight,
  setWeeklyInsights,
  setHealthTips,
  addHealthTip,
} = healthSlice.actions;

export default healthSlice.reducer;