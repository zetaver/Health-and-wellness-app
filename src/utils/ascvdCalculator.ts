/**
 * ASCVD Risk Calculator using the 2013 ACC/AHA Pooled Cohort Equations
 * 
 * This implementation calculates 10-year risk of atherosclerotic cardiovascular disease
 * based on the American College of Cardiology/American Heart Association guidelines.
 * 
 * Reference: Goff DC Jr, Lloyd-Jones DM, Bennett G, et al. 2013 ACC/AHA guideline 
 * on the assessment of cardiovascular risk: a report of the American College of 
 * Cardiology/American Heart Association Task Force on Practice Guidelines.
 */

export interface ASCVDRiskFactors {
  age: number;
  gender: 'male' | 'female';
  race: 'white' | 'african_american' | 'other';
  totalCholesterol: number; // mg/dL
  hdlCholesterol: number; // mg/dL
  systolicBP: number; // mmHg
  diastolicBP: number; // mmHg
  hypertensionTreatment: boolean;
  diabetic: boolean;
  smoker: boolean;
  // Additional risk enhancers (optional)
  familyHistory?: boolean;
  chronicKidneyDisease?: boolean;
  inflammatoryDisease?: boolean;
  prematureMenopause?: boolean;
  ldlCholesterol?: number; // mg/dL
  triglycerides?: number; // mg/dL
  lipoproteinA?: number; // mg/dL
  hscrp?: number; // mg/L
  cac?: number; // Coronary Artery Calcium score
  abi?: number; // Ankle-brachial index
}

export interface ASCVDRiskResult {
  tenYearRisk: number; // Percentage (0-100)
  riskCategory: 'low' | 'borderline' | 'intermediate' | 'high';
  lifetimeRisk?: number;
  riskAge?: number; // Age at which risk becomes significant
  recommendations: {
    lifestyle: string[];
    statin: 'none' | 'moderate' | 'high';
    aspirin: boolean;
    bloodPressure: string;
    followUp: string;
  };
  riskEnhancers: string[];
}

// Coefficient values for Pooled Cohort Equations
const COEFFICIENTS = {
  white_male: {
    lnAge: 12.344,
    lnTotalChol: 11.853,
    lnAgeTotalChol: -2.664,
    lnHDL: -7.990,
    lnAgeHDL: 1.769,
    lnTreatedSBP: 1.797,
    lnAgeTreatedSBP: 0,
    lnUntreatedSBP: 1.764,
    lnAgeUntreatedSBP: 0,
    smoker: 7.837,
    lnAgeSmoker: -1.795,
    diabetes: 0.658,
    meanCoeff: 61.18,
    survivalRate: 0.9144
  },
  african_american_male: {
    lnAge: 2.469,
    lnTotalChol: 0.302,
    lnAgeTotalChol: 0,
    lnHDL: -0.307,
    lnAgeHDL: 0,
    lnTreatedSBP: 1.916,
    lnAgeTreatedSBP: 0,
    lnUntreatedSBP: 1.809,
    lnAgeUntreatedSBP: 0,
    smoker: 0.549,
    lnAgeSmoker: 0,
    diabetes: 0.645,
    meanCoeff: 19.54,
    survivalRate: 0.8954
  },
  white_female: {
    lnAge: -29.799,
    lnTotalChol: 4.884,
    lnAgeTotalChol: -1.105,
    lnHDL: -2.421,
    lnAgeHDL: 0.645,
    lnTreatedSBP: 2.055,
    lnAgeTreatedSBP: 0,
    lnUntreatedSBP: 2.839,
    lnAgeUntreatedSBP: -0.684,
    smoker: 0.661,
    lnAgeSmoker: 0,
    diabetes: 0.874,
    meanCoeff: -29.18,
    survivalRate: 0.9665
  },
  african_american_female: {
    lnAge: 17.114,
    lnTotalChol: 0.940,
    lnAgeTotalChol: 0,
    lnHDL: -18.920,
    lnAgeHDL: 4.475,
    lnTreatedSBP: 29.291,
    lnAgeTreatedSBP: -6.432,
    lnUntreatedSBP: 27.820,
    lnAgeUntreatedSBP: -6.087,
    smoker: 0.691,
    lnAgeSmoker: 0,
    diabetes: 0.874,
    meanCoeff: 86.61,
    survivalRate: 0.9533
  }
};

/**
 * Calculate ASCVD 10-year risk using Pooled Cohort Equations
 */
export function calculateASCVDRisk(factors: ASCVDRiskFactors): ASCVDRiskResult {
  // Validate age range (40-79 years for PCE)
  if (factors.age < 40 || factors.age > 79) {
    throw new Error('ASCVD risk calculator is validated for ages 40-79 years');
  }

  // Determine coefficient set based on race and gender
  let coeffKey: keyof typeof COEFFICIENTS;
  if (factors.race === 'african_american' && factors.gender === 'male') {
    coeffKey = 'african_american_male';
  } else if (factors.race === 'african_american' && factors.gender === 'female') {
    coeffKey = 'african_american_female';
  } else if (factors.gender === 'male') {
    coeffKey = 'white_male';
  } else {
    coeffKey = 'white_female';
  }

  const coeff = COEFFICIENTS[coeffKey];

  // Calculate logarithmic values
  const lnAge = Math.log(factors.age);
  const lnTotalChol = Math.log(factors.totalCholesterol);
  const lnHDL = Math.log(factors.hdlCholesterol);
  const lnSBP = Math.log(factors.systolicBP);
  const lnAgeTotalChol = lnAge * lnTotalChol;
  const lnAgeHDL = lnAge * lnHDL;
  const lnAgeSBP = lnAge * lnSBP;
  const lnAgeSmoker = factors.smoker ? lnAge : 0;

  // Calculate individual variable contributions
  const ageContrib = coeff.lnAge * lnAge;
  const totalCholContrib = coeff.lnTotalChol * lnTotalChol;
  const ageTotalCholContrib = coeff.lnAgeTotalChol * lnAgeTotalChol;
  const hdlContrib = coeff.lnHDL * lnHDL;
  const ageHdlContrib = coeff.lnAgeHDL * lnAgeHDL;
  
  // Blood pressure contribution (treated vs untreated)
  const bpContrib = factors.hypertensionTreatment 
    ? coeff.lnTreatedSBP * lnSBP + coeff.lnAgeTreatedSBP * lnAgeSBP
    : coeff.lnUntreatedSBP * lnSBP + coeff.lnAgeUntreatedSBP * lnAgeSBP;
  
  const smokerContrib = factors.smoker ? coeff.smoker + coeff.lnAgeSmoker * lnAgeSmoker : 0;
  const diabetesContrib = factors.diabetic ? coeff.diabetes : 0;

  // Sum all contributions
  const individualSum = ageContrib + totalCholContrib + ageTotalCholContrib + 
                       hdlContrib + ageHdlContrib + bpContrib + 
                       smokerContrib + diabetesContrib;

  // Calculate risk
  const riskScore = individualSum - coeff.meanCoeff;
  const tenYearRisk = (1 - Math.pow(coeff.survivalRate, Math.exp(riskScore))) * 100;

  // Apply bounds
  const boundedRisk = Math.max(0, Math.min(100, tenYearRisk));

  return {
    tenYearRisk: Math.round(boundedRisk * 10) / 10,
    riskCategory: categorizeRisk(boundedRisk),
    lifetimeRisk: estimateLifetimeRisk(factors),
    riskAge: calculateRiskAge(factors),
    recommendations: generateRecommendations(boundedRisk, factors),
    riskEnhancers: assessRiskEnhancers(factors)
  };
}

/**
 * Categorize risk based on 2018 AHA/ACC guidelines
 */
function categorizeRisk(risk: number): 'low' | 'borderline' | 'intermediate' | 'high' {
  if (risk < 5) return 'low';
  if (risk < 7.5) return 'borderline';
  if (risk < 20) return 'intermediate';
  return 'high';
}

/**
 * Estimate lifetime risk (simplified calculation)
 */
function estimateLifetimeRisk(factors: ASCVDRiskFactors): number {
  let lifetimeRisk = 30; // Base lifetime risk

  // Age adjustment
  if (factors.age > 60) lifetimeRisk += 10;
  else if (factors.age > 50) lifetimeRisk += 5;

  // Gender and race
  if (factors.gender === 'male') lifetimeRisk += 15;
  if (factors.race === 'african_american') lifetimeRisk += 10;

  // Risk factors
  if (factors.smoker) lifetimeRisk += 15;
  if (factors.diabetic) lifetimeRisk += 20;
  if (factors.systolicBP > 140) lifetimeRisk += 10;
  if (factors.totalCholesterol > 240) lifetimeRisk += 10;
  if (factors.hdlCholesterol < 40) lifetimeRisk += 5;

  return Math.min(90, lifetimeRisk);
}

/**
 * Calculate "risk age" - age at which average person has same risk
 */
function calculateRiskAge(factors: ASCVDRiskFactors): number {
  // Simplified calculation - in practice would use more complex algorithm
  let riskAge = factors.age;
  
  if (factors.smoker) riskAge += 8;
  if (factors.diabetic) riskAge += 10;
  if (factors.systolicBP > 140) riskAge += 5;
  if (factors.totalCholesterol > 240) riskAge += 3;
  if (factors.hdlCholesterol < 40) riskAge += 2;

  return Math.min(90, riskAge);
}

/**
 * Generate clinical recommendations based on risk level
 */
function generateRecommendations(risk: number, factors: ASCVDRiskFactors) {
  const recommendations = {
    lifestyle: [] as string[],
    statin: 'none' as 'none' | 'moderate' | 'high',
    aspirin: false,
    bloodPressure: '',
    followUp: ''
  };

  // Lifestyle recommendations (always applicable)
  recommendations.lifestyle = [
    'Maintain a heart-healthy diet rich in vegetables, fruits, whole grains, and lean proteins',
    'Engage in at least 150 minutes of moderate-intensity aerobic activity weekly',
    'Maintain a healthy weight (BMI 18.5-24.9 kg/m²)',
    'Avoid tobacco use and limit alcohol consumption'
  ];

  // Statin recommendations based on 2018 guidelines
  if (risk >= 20) {
    recommendations.statin = 'high';
  } else if (risk >= 7.5) {
    recommendations.statin = 'moderate';
  } else if (risk >= 5 && hasRiskEnhancers(factors)) {
    recommendations.statin = 'moderate';
  }

  // Aspirin for primary prevention (controversial, discuss with physician)
  if (risk >= 10 && factors.age >= 50 && factors.age <= 69) {
    recommendations.aspirin = true;
  }

  // Blood pressure management
  if (factors.systolicBP >= 140 || factors.diastolicBP >= 90) {
    recommendations.bloodPressure = 'Initiate or intensify blood pressure treatment to target <130/80 mmHg';
  } else if (factors.systolicBP >= 130 || factors.diastolicBP >= 80) {
    recommendations.bloodPressure = 'Consider blood pressure treatment, especially if high ASCVD risk';
  }

  // Follow-up recommendations
  if (risk >= 20) {
    recommendations.followUp = 'Follow up every 3-6 months with cardiology consultation';
  } else if (risk >= 7.5) {
    recommendations.followUp = 'Follow up every 6-12 months with primary care';
  } else {
    recommendations.followUp = 'Reassess cardiovascular risk every 4-6 years';
  }

  return recommendations;
}

/**
 * Assess risk-enhancing factors
 */
function assessRiskEnhancers(factors: ASCVDRiskFactors): string[] {
  const enhancers = [];

  if (factors.familyHistory) {
    enhancers.push('Family history of premature ASCVD');
  }

  if (factors.ldlCholesterol && factors.ldlCholesterol >= 160) {
    enhancers.push('LDL cholesterol ≥160 mg/dL');
  }

  if (factors.triglycerides && factors.triglycerides >= 175) {
    enhancers.push('Triglycerides ≥175 mg/dL');
  }

  if (factors.chronicKidneyDisease) {
    enhancers.push('Chronic kidney disease');
  }

  if (factors.inflammatoryDisease) {
    enhancers.push('Chronic inflammatory conditions');
  }

  if (factors.prematureMenopause) {
    enhancers.push('Premature menopause (age <40 years)');
  }

  if (factors.hscrp && factors.hscrp >= 2.0) {
    enhancers.push('High-sensitivity C-reactive protein ≥2.0 mg/L');
  }

  if (factors.lipoproteinA && factors.lipoproteinA >= 50) {
    enhancers.push('Lipoprotein(a) ≥50 mg/dL');
  }

  if (factors.cac && factors.cac >= 100) {
    enhancers.push('Coronary artery calcium score ≥100 Agatston units');
  }

  if (factors.abi && factors.abi < 0.9) {
    enhancers.push('Ankle-brachial index <0.9');
  }

  return enhancers;
}

/**
 * Check if patient has any risk-enhancing factors
 */
function hasRiskEnhancers(factors: ASCVDRiskFactors): boolean {
  return assessRiskEnhancers(factors).length > 0;
}

/**
 * Convert cholesterol from mmol/L to mg/dL
 */
export function convertCholesterolToMgDl(mmolL: number): number {
  return Math.round(mmolL * 38.67);
}

/**
 * Convert cholesterol from mg/dL to mmol/L
 */
export function convertCholesterolToMmolL(mgDl: number): number {
  return Math.round((mgDl / 38.67) * 100) / 100;
}

/**
 * Validate ASCVD risk factors
 */
export function validateRiskFactors(factors: Partial<ASCVDRiskFactors>): string[] {
  const errors = [];

  if (!factors.age || factors.age < 20 || factors.age > 100) {
    errors.push('Age must be between 20 and 100 years');
  }

  if (!factors.gender || !['male', 'female'].includes(factors.gender)) {
    errors.push('Gender must be specified as male or female');
  }

  if (!factors.race || !['white', 'african_american', 'other'].includes(factors.race)) {
    errors.push('Race/ethnicity must be specified');
  }

  if (!factors.totalCholesterol || factors.totalCholesterol < 100 || factors.totalCholesterol > 500) {
    errors.push('Total cholesterol must be between 100-500 mg/dL');
  }

  if (!factors.hdlCholesterol || factors.hdlCholesterol < 20 || factors.hdlCholesterol > 150) {
    errors.push('HDL cholesterol must be between 20-150 mg/dL');
  }

  if (!factors.systolicBP || factors.systolicBP < 80 || factors.systolicBP > 250) {
    errors.push('Systolic blood pressure must be between 80-250 mmHg');
  }

  if (!factors.diastolicBP || factors.diastolicBP < 40 || factors.diastolicBP > 150) {
    errors.push('Diastolic blood pressure must be between 40-150 mmHg');
  }

  return errors;
}