import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Stepper,
  Step,
  StepLabel,
  Typography,
  Paper,
  Button,
  TextField,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormGroup,
  Checkbox,
  Grid,
  InputAdornment,
} from '@mui/material';
import {
  NavigateNext as NextIcon,
  NavigateBefore as BackIcon,
  CheckCircle as CheckIcon,
  Cake as AgeIcon,
  Height as HeightIcon,
  FitnessCenter as WeightIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

import { useAppDispatch, useAppSelector } from '@hooks/redux';
import { updateProfile, completeOnboarding } from '@store/slices/authSlice';
import { HEALTH_GOALS } from '@types/index';

interface OnboardingData {
  age: number;
  gender: 'male' | 'female';
  height: number;
  weight: number;
  healthGoals: string[];
}

const validationSchema = yup.object({
  age: yup
    .number()
    .required('Age is required')
    .min(18, 'Must be at least 18 years old')
    .max(120, 'Must be less than 120 years old'),
  gender: yup
    .string()
    .required('Gender is required')
    .oneOf(['male', 'female'], 'Please select a gender'),
  height: yup
    .number()
    .required('Height is required')
    .min(100, 'Height must be at least 100cm')
    .max(250, 'Height must be less than 250cm'),
  weight: yup
    .number()
    .required('Weight is required')
    .min(30, 'Weight must be at least 30kg')
    .max(300, 'Weight must be less than 300kg'),
  healthGoals: yup
    .array()
    .of(yup.string())
    .min(1, 'Please select at least one health goal'),
});

const steps = ['Personal Information', 'Health Goals', 'Complete Setup'];

const healthGoalOptions = [
  { id: 'weight_management', label: 'Weight Management', description: 'Track weight and maintain healthy BMI' },
  { id: 'heart_health', label: 'Heart Health', description: 'Monitor cardiovascular metrics' },
  { id: 'blood_pressure', label: 'Blood Pressure', description: 'Keep blood pressure in healthy range' },
  { id: 'medication_adherence', label: 'Medication Adherence', description: 'Never miss medication doses' },
  { id: 'fitness', label: 'Fitness & Activity', description: 'Stay active and reach step goals' },
  { id: 'sleep', label: 'Better Sleep', description: 'Improve sleep quality and duration' },
  { id: 'stress_management', label: 'Stress Management', description: 'Reduce stress for better health' },
  { id: 'nutrition', label: 'Nutrition', description: 'Eat healthier and stay hydrated' },
];

const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  
  const [activeStep, setActiveStep] = React.useState(0);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const {
    control,
    handleSubmit,
    trigger,
    watch,
    formState: { errors, isValid },
  } = useForm<OnboardingData>({
    resolver: yupResolver(validationSchema),
    mode: 'onChange',
    defaultValues: {
      age: user?.age || 0,
      gender: user?.gender || 'male',
      height: user?.height || 0,
      weight: user?.weight || 0,
      healthGoals: user?.healthGoals || [],
    },
  });

  const watchedValues = watch();

  const handleNext = async () => {
    let fieldsToValidate: (keyof OnboardingData)[] = [];
    
    switch (activeStep) {
      case 0:
        fieldsToValidate = ['age', 'gender', 'height', 'weight'];
        break;
      case 1:
        fieldsToValidate = ['healthGoals'];
        break;
    }
    
    const isStepValid = await trigger(fieldsToValidate);
    
    if (isStepValid) {
      if (activeStep === steps.length - 1) {
        handleSubmit(onSubmit)();
      } else {
        setActiveStep((prev) => prev + 1);
      }
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const onSubmit = async (data: OnboardingData) => {
    setIsSubmitting(true);
    try {
      // Update user profile
      await dispatch(updateProfile({
        age: data.age,
        gender: data.gender,
        height: data.height,
        weight: data.weight,
        healthGoals: data.healthGoals,
      }));

      // Mark onboarding as complete
      dispatch(completeOnboarding());

      toast.success('Welcome to Health & Wellness!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to complete setup. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <motion.div
            key="step0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
              Tell us about yourself
            </Typography>
            <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
              This information helps us personalize your health journey and provide accurate risk assessments.
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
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
                      helperText={errors.age?.message}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AgeIcon />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => (
                    <FormControl error={!!errors.gender}>
                      <FormLabel>Gender</FormLabel>
                      <RadioGroup {...field} row>
                        <FormControlLabel value="male" control={<Radio />} label="Male" />
                        <FormControlLabel value="female" control={<Radio />} label="Female" />
                      </RadioGroup>
                      {errors.gender && (
                        <Typography variant="caption" color="error">
                          {errors.gender.message}
                        </Typography>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="height"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Height"
                      type="number"
                      error={!!errors.height}
                      helperText={errors.height?.message || 'In centimeters'}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <HeightIcon />
                          </InputAdornment>
                        ),
                        endAdornment: <InputAdornment position="end">cm</InputAdornment>,
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="weight"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Weight"
                      type="number"
                      error={!!errors.weight}
                      helperText={errors.weight?.message || 'In kilograms'}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <WeightIcon />
                          </InputAdornment>
                        ),
                        endAdornment: <InputAdornment position="end">kg</InputAdornment>,
                      }}
                    />
                  )}
                />
              </Grid>
            </Grid>

            {watchedValues.height && watchedValues.weight && (
              <Box sx={{ mt: 3, p: 2, bgcolor: 'primary.light', borderRadius: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  BMI: {((watchedValues.weight / ((watchedValues.height / 100) ** 2)) || 0).toFixed(1)}
                </Typography>
              </Box>
            )}
          </motion.div>
        );

      case 1:
        return (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
              Choose Your Health Goals
            </Typography>
            <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
              Select the areas you'd like to focus on. You can change these later.
            </Typography>

            <Controller
              name="healthGoals"
              control={control}
              render={({ field }) => (
                <FormControl error={!!errors.healthGoals}>
                  <FormGroup>
                    <Grid container spacing={2}>
                      {healthGoalOptions.map((goal) => (
                        <Grid item xs={12} sm={6} key={goal.id}>
                          <Paper
                            sx={{
                              p: 2,
                              border: 1,
                              borderColor: field.value.includes(goal.id) ? 'primary.main' : 'divider',
                              bgcolor: field.value.includes(goal.id) ? 'primary.light' : 'background.paper',
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              '&:hover': {
                                borderColor: 'primary.main',
                              },
                            }}
                            onClick={() => {
                              const newValue = field.value.includes(goal.id)
                                ? field.value.filter(id => id !== goal.id)
                                : [...field.value, goal.id];
                              field.onChange(newValue);
                            }}
                          >
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={field.value.includes(goal.id)}
                                  onChange={() => {}}
                                />
                              }
                              label={
                                <Box>
                                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                    {goal.label}
                                  </Typography>
                                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                                    {goal.description}
                                  </Typography>
                                </Box>
                              }
                              sx={{ width: '100%', m: 0 }}
                            />
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </FormGroup>
                  {errors.healthGoals && (
                    <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                      {errors.healthGoals.message}
                    </Typography>
                  )}
                </FormControl>
              )}
            />
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <CheckIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
              <Typography variant="h4" sx={{ mb: 2, fontWeight: 600 }}>
                You're All Set!
              </Typography>
              <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
                Welcome to your personalized health journey. Let's start tracking your progress!
              </Typography>

              <Paper sx={{ p: 3, textAlign: 'left', maxWidth: 400, mx: 'auto' }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Your Profile Summary
                </Typography>
                <Box sx={{ display: 'grid', gap: 1 }}>
                  <Typography variant="body2">
                    <strong>Age:</strong> {watchedValues.age} years
                  </Typography>
                  <Typography variant="body2">
                    <strong>Gender:</strong> {watchedValues.gender?.charAt(0).toUpperCase() + watchedValues.gender?.slice(1)}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Height:</strong> {watchedValues.height} cm
                  </Typography>
                  <Typography variant="body2">
                    <strong>Weight:</strong> {watchedValues.weight} kg
                  </Typography>
                  <Typography variant="body2">
                    <strong>Goals:</strong> {watchedValues.healthGoals?.length} selected
                  </Typography>
                </Box>
              </Paper>
            </Box>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 4 }}>
      <Container maxWidth="md">
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <AnimatePresence mode="wait">
            {renderStepContent(activeStep)}
          </AnimatePresence>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4, pt: 3, borderTop: 1, borderColor: 'divider' }}>
            <Button
              onClick={handleBack}
              disabled={activeStep === 0}
              startIcon={<BackIcon />}
              sx={{ visibility: activeStep === 0 ? 'hidden' : 'visible' }}
            >
              Back
            </Button>

            <Button
              variant="contained"
              onClick={handleNext}
              disabled={isSubmitting}
              endIcon={activeStep === steps.length - 1 ? <CheckIcon /> : <NextIcon />}
              size="large"
            >
              {activeStep === steps.length - 1 
                ? (isSubmitting ? 'Setting up...' : 'Complete Setup')
                : 'Next'
              }
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default OnboardingPage;