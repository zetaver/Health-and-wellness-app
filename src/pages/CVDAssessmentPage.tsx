import React from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Box,
  Button,
  Alert,
  Chip,
} from '@mui/material';
import {
  Favorite as HeartIcon,
  Assessment as AssessmentIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

import { useAppSelector } from '@hooks/redux';
import { getRiskColor, getRiskLabel } from '@utils/theme';

const CVDAssessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const { cvdRiskProfile } = useAppSelector((state) => state.health);

  const handleStartAssessment = () => {
    // In a real app, this would navigate to the assessment form
    // For now, we'll show a placeholder
    console.log('Starting CVD assessment...');
  };

  const handleRetakeAssessment = () => {
    console.log('Retaking CVD assessment...');
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              display: 'inline-flex',
              p: 3,
              borderRadius: '50%',
              bgcolor: 'primary.light',
              mb: 2,
            }}
          >
            <HeartIcon sx={{ fontSize: 48, color: 'primary.main' }} />
          </Box>
          <Typography variant="h3" sx={{ fontWeight: 700, mb: 2 }}>
            CVD Risk Assessment
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
            Evaluate your 10-year cardiovascular disease risk using the clinically validated 
            Framingham Risk Score algorithm
          </Typography>
        </Box>

        {/* Current Assessment */}
        {cvdRiskProfile ? (
          <Card sx={{ mb: 4, border: 2, borderColor: getRiskColor(cvdRiskProfile.riskScore) }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Your Current Risk Assessment
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Typography variant="h2" sx={{ 
                  fontWeight: 700, 
                  color: getRiskColor(cvdRiskProfile.riskScore),
                  mb: 1,
                }}>
                  {cvdRiskProfile.riskScore.toFixed(1)}%
                </Typography>
                <Chip 
                  label={getRiskLabel(cvdRiskProfile.riskScore)}
                  sx={{ 
                    bgcolor: getRiskColor(cvdRiskProfile.riskScore),
                    color: 'white',
                    fontWeight: 600,
                  }}
                />
              </Box>

              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                10-year risk of developing cardiovascular disease
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Last updated: {new Date(cvdRiskProfile.calculatedAt).toLocaleDateString()}
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Button 
                  variant="contained" 
                  startIcon={<AssessmentIcon />}
                  onClick={handleRetakeAssessment}
                >
                  Retake Assessment
                </Button>
                <Button 
                  variant="outlined"
                  onClick={() => navigate('/dashboard')}
                >
                  View Recommendations
                </Button>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Card sx={{ mb: 4 }}>
            <CardContent sx={{ textAlign: 'center', py: 4 }}>
              <AssessmentIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                Complete Your First Assessment
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 400, mx: 'auto' }}>
                Get personalized insights into your cardiovascular health and receive 
                tailored recommendations to reduce your risk.
              </Typography>
              <Button 
                variant="contained" 
                size="large"
                startIcon={<HeartIcon />}
                onClick={handleStartAssessment}
                sx={{ mb: 2 }}
              >
                Start Assessment
              </Button>
              <Typography variant="caption" display="block" color="text.secondary">
                Takes approximately 5-7 minutes
              </Typography>
            </CardContent>
          </Card>
        )}

        {/* Information Cards */}
        <Box sx={{ display: 'grid', gap: 3, md: { gridTemplateColumns: 'repeat(2, 1fr)' } }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <TrendingUpIcon sx={{ mr: 1, color: 'success.main' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  What is CVD Risk?
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Cardiovascular disease (CVD) risk is the probability of developing heart disease 
                or stroke within the next 10 years. This assessment considers factors like age, 
                blood pressure, cholesterol levels, and lifestyle habits.
              </Typography>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <AssessmentIcon sx={{ mr: 1, color: 'primary.main' }} />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Framingham Risk Score
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                We use the clinically validated Framingham Risk Score, which has been 
                extensively studied and is recommended by major health organizations 
                for CVD risk assessment.
              </Typography>
            </CardContent>
          </Card>
        </Box>

        {/* Disclaimer */}
        <Alert severity="info" sx={{ mt: 4 }}>
          <Typography variant="body2">
            <strong>Important:</strong> This assessment is for informational purposes only 
            and should not replace professional medical advice. Please consult with your 
            healthcare provider for personalized recommendations and discuss any concerns 
            about your cardiovascular health.
          </Typography>
        </Alert>

        {/* NHS Resources */}
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              Additional Resources
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Learn more about cardiovascular health from trusted sources:
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button variant="outlined" size="small" href="https://www.nhs.uk/conditions/cardiovascular-disease/" target="_blank">
                NHS CVD Information
              </Button>
              <Button variant="outlined" size="small" href="https://www.bhf.org.uk/" target="_blank">
                British Heart Foundation
              </Button>
              <Button variant="outlined" size="small" href="https://www.nhs.uk/better-health/" target="_blank">
                NHS Better Health
              </Button>
            </Box>
          </CardContent>
        </Card>
      </motion.div>
    </Container>
  );
};

export default CVDAssessmentPage;