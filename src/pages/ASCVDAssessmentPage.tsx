import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Container,
  Typography,
  Box,
  Paper,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Button,
  Grid,
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  InputAdornment,
  Alert,
  Divider,
  Collapse,
  IconButton,
  Tooltip,
  Link,
  Chip,
} from '@mui/material';
import {
  NavigateNext,
  NavigateBefore,
  Calculate,
  Info,
  Warning,
  ExpandMore,
  ExpandLess,
  Help,
} from '@mui/icons-material';
import { LoadingButton } from '@mui/lab';
import { motion, AnimatePresence } from 'framer-motion';

import { RootState } from '@store/index';
import { calculateASCVDRiskProfile } from '@store/slices/healthSlice';
import { ASCVDAssessmentForm } from '@types/index';
import { validateRiskFactors, convertCholesterolToMgDl, convertCholesterolToMmolL } from '@utils/ascvdCalculator';

const validationSchema = yup.object({
  // Demographics
  age: yup.number().required('Age is required').min(20, 'Minimum age is 20').max(100, 'Maximum age is 100'),
  gender: yup.string().required('Gender is required').oneOf(['male', 'female']),
  race: yup.string().required('Race/ethnicity is required').oneOf(['white', 'african_american', 'other']),
  
  // Laboratory values
  totalCholesterol: yup.number().required('Total cholesterol is required').min(100).max(500),
  hdlCholesterol: yup.number().required('HDL cholesterol is required').min(20).max(150),
  ldlCholesterol: yup.number().optional().min(50).max(400),
  triglycerides: yup.number().optional().min(50).max(1000),
  
  // Blood pressure
  systolicBP: yup.number().required('Systolic blood pressure is required').min(80).max(250),
  diastolicBP: yup.number().required('Diastolic blood pressure is required').min(40).max(150),
  hypertensionTreatment: yup.boolean().required(),
  
  // Risk factors
  diabetic: yup.boolean().required(),
  smoker: yup.boolean().required(),
  familyHistory: yup.boolean().optional(),
  
  // Risk enhancers
  chronicKidneyDisease: yup.boolean().optional(),
  inflammatoryDisease: yup.boolean().optional(),
  prematureMenopause: yup.boolean().optional(),
  lipoproteinA: yup.number().optional().min(5).max(200),
  hscrp: yup.number().optional().min(0.1).max(20),
  cac: yup.number().optional().min(0).max(5000),
  abi: yup.number().optional().min(0.3).max(1.5),
});

const steps = [
  'Demographics',
  'Laboratory Values',
  'Blood Pressure',
  'Risk Factors',
  'Risk Enhancers'
];

const ASCVDAssessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { loading, error } = useSelector((state: RootState) => state.health);

  const [activeStep, setActiveStep] = useState(0);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [cholesterolUnit, setCholesterolUnit] = useState<'mg/dl' | 'mmol/l'>('mg/dl');

  const { control, handleSubmit, watch, setValue, formState: { errors, isValid } } = useForm<ASCVDAssessmentForm>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      age: user?.age || 45,
      gender: user?.gender || 'male',
      race: user?.race || 'white',
      hypertensionTreatment: false,
      diabetic: false,
      smoker: false,
      familyHistory: false,
      chronicKidneyDisease: false,
      inflammatoryDisease: false,
      prematureMenopause: false,
    },
    mode: 'onChange'
  });

  const watchedValues = watch();

  useEffect(() => {
    // Auto-fill user data if available
    if (user) {
      setValue('age', user.age);
      setValue('gender', user.gender);
      if (user.race) setValue('race', user.race);
    }
  }, [user, setValue]);

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const convertCholesterolValue = (value: number, fromUnit: 'mg/dl' | 'mmol/l', toUnit: 'mg/dl' | 'mmol/l'): number => {
    if (fromUnit === toUnit) return value;
    return fromUnit === 'mg/dl' ? convertCholesterolToMmolL(value) : convertCholesterolToMgDl(value);
  };

  const onSubmit = async (data: ASCVDAssessmentForm) => {
    if (!user) return;

    try {
      const formData = {
        ...data,
        userId: user.id
      };

      const result = await dispatch(calculateASCVDRiskProfile(formData));
      
      if (calculateASCVDRiskProfile.fulfilled.match(result)) {
        navigate('/ascvd-results');
      }
    } catch (error) {
      console.error('Error calculating ASCVD risk:', error);
    }
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Controller
                name="age"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Age"
                    type="number"
                    error={!!errors.age}
                    helperText={errors.age?.message || 'Age in years (20-100)'}
                    inputProps={{ min: 20, max: 100 }}
                    required
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl component="fieldset" error={!!errors.gender} required>
                <FormLabel component="legend">Gender</FormLabel>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup {...field} row>
                      <FormControlLabel value="male" control={<Radio />} label="Male" />
                      <FormControlLabel value="female" control={<Radio />} label="Female" />
                    </RadioGroup>
                  )}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl component="fieldset" error={!!errors.race} required>
                <FormLabel component="legend">Race/Ethnicity</FormLabel>
                <Controller
                  name="race"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup {...field}>
                      <FormControlLabel value="white" control={<Radio />} label="White/Caucasian" />
                      <FormControlLabel value="african_american" control={<Radio />} label="African American/Black" />
                      <FormControlLabel value="other" control={<Radio />} label="Other/Asian/Hispanic" />
                    </RadioGroup>
                  )}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  The ASCVD Risk Calculator uses different equations based on race and gender. 
                  This information helps provide the most accurate risk assessment based on population-specific data.
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );

      case 1:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Typography variant="h6">Laboratory Values</Typography>
                <Chip 
                  label={`Units: ${cholesterolUnit.toUpperCase()}`}
                  onClick={() => setCholesterolUnit(cholesterolUnit === 'mg/dl' ? 'mmol/l' : 'mg/dl')}
                  clickable
                  variant="outlined"
                />
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Controller
                name="totalCholesterol"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Total Cholesterol"
                    type="number"
                    error={!!errors.totalCholesterol}
                    helperText={errors.totalCholesterol?.message || `Normal: ${cholesterolUnit === 'mg/dl' ? '<200 mg/dL' : '<5.2 mmol/L'}`}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">{cholesterolUnit}</InputAdornment>
                    }}
                    required
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Controller
                name="hdlCholesterol"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="HDL Cholesterol"
                    type="number"
                    error={!!errors.hdlCholesterol}
                    helperText={errors.hdlCholesterol?.message || `Good: ${cholesterolUnit === 'mg/dl' ? '>40 mg/dL (M), >50 mg/dL (F)' : '>1.0 mmol/L (M), >1.3 mmol/L (F)'}`}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">{cholesterolUnit}</InputAdornment>
                    }}
                    required
                  />
                )}
              />
            </Grid>
            
            {/* Optional advanced lipids */}
            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="subtitle2" color="text.secondary">
                  Optional Advanced Lipids
                </Typography>
                <IconButton size="small" onClick={() => toggleSection('advancedLipids')}>
                  {expandedSections.advancedLipids ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Box>
              <Collapse in={expandedSections.advancedLipids}>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="ldlCholesterol"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="LDL Cholesterol (Optional)"
                          type="number"
                          error={!!errors.ldlCholesterol}
                          helperText={errors.ldlCholesterol?.message || `Target: ${cholesterolUnit === 'mg/dl' ? '<100 mg/dL' : '<2.6 mmol/L'}`}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">{cholesterolUnit}</InputAdornment>
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="triglycerides"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Triglycerides (Optional)"
                          type="number"
                          error={!!errors.triglycerides}
                          helperText={errors.triglycerides?.message || `Normal: ${cholesterolUnit === 'mg/dl' ? '<150 mg/dL' : '<1.7 mmol/L'}`}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">{cholesterolUnit}</InputAdornment>
                          }}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Collapse>
            </Grid>

            <Grid item xs={12}>
              <Alert severity="info">
                <Typography variant="body2">
                  These values should be from a recent lipid panel (within the last year). 
                  Fasting is preferred but not required for total and HDL cholesterol.
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );

      case 2:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Blood Pressure</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Controller
                name="systolicBP"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Systolic Blood Pressure"
                    type="number"
                    error={!!errors.systolicBP}
                    helperText={errors.systolicBP?.message || 'Normal: <120 mmHg'}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">mmHg</InputAdornment>
                    }}
                    required
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Controller
                name="diastolicBP"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Diastolic Blood Pressure"
                    type="number"
                    error={!!errors.diastolicBP}
                    helperText={errors.diastolicBP?.message || 'Normal: <80 mmHg'}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">mmHg</InputAdornment>
                    }}
                    required
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Currently taking blood pressure medication?</FormLabel>
                <Controller
                  name="hypertensionTreatment"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup {...field} value={field.value ? 'true' : 'false'} onChange={(e) => field.onChange(e.target.value === 'true')}>
                      <FormControlLabel value="false" control={<Radio />} label="No" />
                      <FormControlLabel value="true" control={<Radio />} label="Yes" />
                    </RadioGroup>
                  )}
                />
              </FormControl>
            </Grid>

            {/* Blood pressure categories */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2, bgcolor: 'background.default' }}>
                <Typography variant="subtitle2" gutterBottom>Blood Pressure Categories (AHA/ACC Guidelines)</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6} md={3}>
                    <Typography variant="body2" fontWeight="bold" color="success.main">Normal</Typography>
                    <Typography variant="body2">&lt;120 and &lt;80</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography variant="body2" fontWeight="bold" color="warning.main">Elevated</Typography>
                    <Typography variant="body2">120-129 and &lt;80</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography variant="body2" fontWeight="bold" color="orange">Stage 1 HTN</Typography>
                    <Typography variant="body2">130-139 or 80-89</Typography>
                  </Grid>
                  <Grid item xs={6} md={3}>
                    <Typography variant="body2" fontWeight="bold" color="error.main">Stage 2 HTN</Typography>
                    <Typography variant="body2">≥140 or ≥90</Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        );

      case 3:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>Primary Risk Factors</Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Diabetes</FormLabel>
                <Controller
                  name="diabetic"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup {...field} value={field.value ? 'true' : 'false'} onChange={(e) => field.onChange(e.target.value === 'true')}>
                      <FormControlLabel value="false" control={<Radio />} label="No" />
                      <FormControlLabel value="true" control={<Radio />} label="Yes" />
                    </RadioGroup>
                  )}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl component="fieldset">
                <FormLabel component="legend">Current Smoker</FormLabel>
                <Controller
                  name="smoker"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup {...field} value={field.value ? 'true' : 'false'} onChange={(e) => field.onChange(e.target.value === 'true')}>
                      <FormControlLabel value="false" control={<Radio />} label="No" />
                      <FormControlLabel value="true" control={<Radio />} label="Yes" />
                    </RadioGroup>
                  )}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl component="fieldset">
                <FormLabel component="legend">
                  Family History of Premature CVD
                  <Tooltip title="First-degree relative with CVD: Men <55 years, Women <65 years">
                    <IconButton size="small">
                      <Help fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </FormLabel>
                <Controller
                  name="familyHistory"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup {...field} value={field.value ? 'true' : 'false'} onChange={(e) => field.onChange(e.target.value === 'true')}>
                      <FormControlLabel value="false" control={<Radio />} label="No" />
                      <FormControlLabel value="true" control={<Radio />} label="Yes" />
                    </RadioGroup>
                  )}
                />
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Alert severity="info">
                <Typography variant="body2">
                  <strong>Diabetes:</strong> Type 1 or Type 2 diabetes, or HbA1c ≥6.5% (48 mmol/mol)<br/>
                  <strong>Smoking:</strong> Current cigarette use or quit within the last 12 months<br/>
                  <strong>Family History:</strong> Premature coronary disease in first-degree relatives (father/brother &lt;55 years, mother/sister &lt;65 years)
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );

      case 4:
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="h6">Risk-Enhancing Factors</Typography>
                <Tooltip title="These factors may influence treatment decisions for borderline or intermediate risk patients">
                  <IconButton size="small">
                    <Info fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                These optional factors can help refine risk assessment and treatment decisions.
              </Typography>
            </Grid>

            {/* Medical Conditions */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>Medical Conditions</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Controller
                        name="chronicKidneyDisease"
                        control={control}
                        render={({ field }) => (
                          <Checkbox {...field} checked={field.value || false} />
                        )}
                      />
                    }
                    label="Chronic Kidney Disease"
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <FormControlLabel
                    control={
                      <Controller
                        name="inflammatoryDisease"
                        control={control}
                        render={({ field }) => (
                          <Checkbox {...field} checked={field.value || false} />
                        )}
                      />
                    }
                    label="Inflammatory Disease (RA, lupus, psoriasis)"
                  />
                </Grid>
                {watchedValues.gender === 'female' && (
                  <Grid item xs={12} md={4}>
                    <FormControlLabel
                      control={
                        <Controller
                          name="prematureMenopause"
                          control={control}
                          render={({ field }) => (
                            <Checkbox {...field} checked={field.value || false} />
                          )}
                        />
                      }
                      label="Premature Menopause (&lt;40 years)"
                    />
                  </Grid>
                )}
              </Grid>
            </Grid>

            <Divider sx={{ my: 2, width: '100%' }} />

            {/* Advanced Laboratory Values */}
            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="subtitle2">Advanced Laboratory Values</Typography>
                <IconButton size="small" onClick={() => toggleSection('advancedLab')}>
                  {expandedSections.advancedLab ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Box>
              <Collapse in={expandedSections.advancedLab}>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="lipoproteinA"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Lipoprotein(a)"
                          type="number"
                          error={!!errors.lipoproteinA}
                          helperText={errors.lipoproteinA?.message || 'Risk enhancer: ≥50 mg/dL'}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">mg/dL</InputAdornment>
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="hscrp"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="High-sensitivity CRP"
                          type="number"
                          error={!!errors.hscrp}
                          helperText={errors.hscrp?.message || 'Risk enhancer: ≥2.0 mg/L'}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">mg/L</InputAdornment>
                          }}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Collapse>
            </Grid>

            <Divider sx={{ my: 2, width: '100%' }} />

            {/* Imaging Studies */}
            <Grid item xs={12}>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="subtitle2">Imaging Studies</Typography>
                <IconButton size="small" onClick={() => toggleSection('imaging')}>
                  {expandedSections.imaging ? <ExpandLess /> : <ExpandMore />}
                </IconButton>
              </Box>
              <Collapse in={expandedSections.imaging}>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="cac"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Coronary Artery Calcium Score"
                          type="number"
                          error={!!errors.cac}
                          helperText={errors.cac?.message || 'Risk enhancer: ≥100 Agatston units'}
                          InputProps={{
                            endAdornment: <InputAdornment position="end">Agatston units</InputAdornment>
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="abi"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Ankle-Brachial Index"
                          type="number"
                          error={!!errors.abi}
                          helperText={errors.abi?.message || 'Risk enhancer: <0.9'}
                          inputProps={{ step: 0.01, min: 0.3, max: 1.5 }}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Collapse>
            </Grid>

            <Grid item xs={12}>
              <Alert severity="info">
                <Typography variant="body2">
                  Risk-enhancing factors are considered when 10-year ASCVD risk is borderline (5-&lt;7.5%) 
                  or intermediate (7.5-&lt;20%) to help guide treatment decisions.
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
          ASCVD Risk Assessment
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Calculate your 10-year risk of atherosclerotic cardiovascular disease using the 2013 ACC/AHA Pooled Cohort Equations.
        </Typography>

        <Paper sx={{ p: 4 }}>
          <Stepper activeStep={activeStep} orientation="vertical">
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
                <StepContent>
                  <Box sx={{ mt: 2, mb: 1 }}>
                    {getStepContent(index)}
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <div>
                      {index === steps.length - 1 ? (
                        <LoadingButton
                          loading={loading}
                          startIcon={<Calculate />}
                          variant="contained"
                          onClick={handleSubmit(onSubmit)}
                          sx={{ mt: 1, mr: 1 }}
                        >
                          Calculate Risk
                        </LoadingButton>
                      ) : (
                        <Button
                          variant="contained"
                          onClick={handleNext}
                          sx={{ mt: 1, mr: 1 }}
                          endIcon={<NavigateNext />}
                        >
                          Continue
                        </Button>
                      )}
                      <Button
                        disabled={index === 0}
                        onClick={handleBack}
                        sx={{ mt: 1, mr: 1 }}
                        startIcon={<NavigateBefore />}
                      >
                        Back
                      </Button>
                    </div>
                  </Box>
                </StepContent>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </Paper>

        <Paper sx={{ p: 3, mt: 3, bgcolor: 'background.default' }}>
          <Typography variant="h6" gutterBottom>Important Notes</Typography>
          <Typography variant="body2" paragraph>
            • The ASCVD Risk Calculator is intended for adults 40-79 years old without existing cardiovascular disease
          </Typography>
          <Typography variant="body2" paragraph>
            • Results should be interpreted by a healthcare professional and used alongside clinical judgment
          </Typography>
          <Typography variant="body2" paragraph>
            • This calculator estimates risk for heart attack, stroke, and cardiovascular death over 10 years
          </Typography>
          <Typography variant="body2">
            • For more information, visit the{' '}
            <Link href="https://www.acc.org/tools-and-practice-support/mobile-resources/features/2013-prevention-guideline-ascvd-risk-estimator" target="_blank" rel="noopener">
              ACC/AHA Risk Calculator
            </Link>
          </Typography>
        </Paper>
      </motion.div>
    </Container>
  );
};

export default ASCVDAssessmentPage;