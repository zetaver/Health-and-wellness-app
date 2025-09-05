import React from 'react';
import {
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  Favorite as HeartIcon,
  TrendingUp as TrendingUpIcon,
  Assignment as AssignmentIcon,
  LocalHospital as MedicalIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';

import { useAppSelector } from '@hooks/redux';
import { getRiskColor, getRiskLabel } from '@utils/theme';
import ASCVDRiskWidget from '@components/ASCVDRiskWidget';

const DashboardPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);
  const { cvdRiskProfile, ascvdRiskProfile, goals } = useAppSelector((state) => state.health);
  const { upcomingReminders, adherenceStats } = useAppSelector((state) => state.medication);

  // Mock data for demonstration
  const todaysMetrics = {
    steps: 7842,
    stepsGoal: 10000,
    sleep: 7.5,
    sleepGoal: 8,
    water: 1200,
    waterGoal: 2000,
  };

  const quickStats = [
    {
      title: 'CVD Risk Score',
      value: cvdRiskProfile ? `${cvdRiskProfile.riskScore.toFixed(1)}%` : 'Not assessed',
      subtitle: cvdRiskProfile ? getRiskLabel(cvdRiskProfile.riskScore) : 'Complete assessment',
      icon: <HeartIcon />,
      color: cvdRiskProfile ? getRiskColor(cvdRiskProfile.riskScore) : 'text.secondary',
      action: 'Assess Risk',
      path: '/cvd-assessment',
    },
    {
      title: 'Medication Adherence',
      value: `${adherenceStats.weekly}%`,
      subtitle: 'This week',
      icon: <MedicalIcon />,
      color: adherenceStats.weekly >= 80 ? 'success.main' : adherenceStats.weekly >= 60 ? 'warning.main' : 'error.main',
      action: 'View Medications',
      path: '/medications',
    },
    {
      title: 'Health Goals',
      value: `${goals.filter(g => g.isActive).length}`,
      subtitle: 'Active goals',
      icon: <TrendingUpIcon />,
      color: 'primary.main',
      action: 'Track Progress',
      path: '/health-tracking',
    },
    {
      title: 'Health Score',
      value: '82',
      subtitle: 'Out of 100',
      icon: <AssignmentIcon />,
      color: 'success.main',
      action: 'View Insights',
      path: '/health-tracking',
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
            Good morning, {user?.email?.split('@')[0] || 'User'}! 👋
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Here's your health overview for today. Keep up the great work!
          </Typography>
        </Box>
      </motion.div>

      {/* Quick Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {quickStats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={stat.title}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4,
                  },
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 2,
                        bgcolor: `${stat.color}15`,
                        color: stat.color,
                        mr: 2,
                      }}
                    >
                      {stat.icon}
                    </Box>
                    <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600 }}>
                      {stat.title}
                    </Typography>
                  </Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: stat.color }}>
                    {stat.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {stat.subtitle}
                  </Typography>
                  <Button size="small" sx={{ textTransform: 'none' }}>
                    {stat.action}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </Grid>
        ))}
      </Grid>

      {/* Today's Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
                  Today's Progress
                </Typography>
                
                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Steps</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {todaysMetrics.steps.toLocaleString()} / {todaysMetrics.stepsGoal.toLocaleString()}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(todaysMetrics.steps / todaysMetrics.stepsGoal) * 100}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>

                <Box sx={{ mb: 3 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Sleep</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {todaysMetrics.sleep}h / {todaysMetrics.sleepGoal}h
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(todaysMetrics.sleep / todaysMetrics.sleepGoal) * 100}
                    sx={{ height: 8, borderRadius: 4 }}
                    color="secondary"
                  />
                </Box>

                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Water Intake</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {todaysMetrics.water}ml / {todaysMetrics.waterGoal}ml
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={(todaysMetrics.water / todaysMetrics.waterGoal) * 100}
                    sx={{ height: 8, borderRadius: 4 }}
                    color="info"
                  />
                </Box>

                <Box sx={{ mt: 3, textAlign: 'center' }}>
                  <Button variant="outlined" size="small">
                    View Detailed Tracking
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={4}>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Upcoming Reminders
                </Typography>
                {upcomingReminders.length > 0 ? (
                  upcomingReminders.slice(0, 3).map((reminder) => (
                    <Box key={reminder.id} sx={{ mb: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {reminder.medicationName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {new Date(reminder.scheduledTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </Box>
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No upcoming reminders
                  </Typography>
                )}
                <Button size="small" sx={{ mt: 1 }}>
                  Manage Medications
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  Health Tips
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Chip label="Heart Health" size="small" sx={{ mb: 1 }} />
                  <Typography variant="body2">
                    Regular physical activity can reduce your cardiovascular disease risk by up to 30%.
                  </Typography>
                </Box>
                <Button size="small">
                  More Tips
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* ASCVD Risk Assessment Widget */}
      {ascvdRiskProfile && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <Box sx={{ mb: 4 }}>
            <ASCVDRiskWidget riskProfile={ascvdRiskProfile} showDetails={true} />
          </Box>
        </motion.div>
      )}

      {/* Call-to-action for ASCVD Assessment */}
      {!ascvdRiskProfile && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <Box sx={{ mb: 4 }}>
            <Card sx={{ 
              bgcolor: 'primary.main', 
              color: 'primary.contrastText',
              background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)'
            }}>
              <CardContent sx={{ p: 4, textAlign: 'center' }}>
                <HeartIcon sx={{ fontSize: 48, mb: 2 }} />
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
                  Complete Your ASCVD Risk Assessment
                </Typography>
                <Typography variant="body1" sx={{ mb: 3, opacity: 0.9 }}>
                  Get a comprehensive assessment of your 10-year cardiovascular disease risk using 
                  the latest clinical guidelines and personalized recommendations.
                </Typography>
                <Button 
                  variant="contained" 
                  size="large"
                  sx={{ 
                    bgcolor: 'white', 
                    color: 'primary.main',
                    '&:hover': { bgcolor: 'grey.100' }
                  }}
                  onClick={() => window.location.href = '/ascvd-assessment'}
                >
                  Start Assessment
                </Button>
              </CardContent>
            </Card>
          </Box>
        </motion.div>
      )}
    </Container>
  );
};

export default DashboardPage;