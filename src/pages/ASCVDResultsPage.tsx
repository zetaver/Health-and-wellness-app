import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Button,
  Card,
  CardContent,
  LinearProgress,
  Chip,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Favorite,
  LocalHospital,
  Assignment,
  Share,
  Print,
  Info,
  Warning,
  CheckCircle,
  Cancel,
  ExpandMore,
  Timeline,
  Assessment,
  Medication,
  FitnessCenter,
  Restaurant,
  SmokingRooms,
  MonitorHeart,
} from '@mui/icons-material';
import { LoadingButton } from '@mui/lab';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

import { RootState } from '@store/index';
import { ASCVDRiskProfile } from '@types/index';

const COLORS = {
  low: '#4caf50',
  borderline: '#ff9800',
  intermediate: '#ff5722',
  high: '#f44336'
};

const ASCVDResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const { ascvdRiskProfile, ascvdHistory, loading } = useSelector((state: RootState) => state.health);
  const { user } = useSelector((state: RootState) => state.auth);

  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [detailsExpanded, setDetailsExpanded] = useState(false);

  useEffect(() => {
    if (!ascvdRiskProfile && !loading) {
      navigate('/ascvd-assessment');
    }
  }, [ascvdRiskProfile, loading, navigate]);

  if (!ascvdRiskProfile) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="h5">No risk assessment found</Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Please complete the ASCVD risk assessment first.
        </Typography>
        <Button variant="contained" onClick={() => navigate('/ascvd-assessment')}>
          Start Assessment
        </Button>
      </Container>
    );
  }

  const getRiskColor = (category: string) => COLORS[category as keyof typeof COLORS] || COLORS.low;

  const getRiskIcon = (category: string) => {
    switch (category) {
      case 'low': return <CheckCircle sx={{ color: COLORS.low }} />;
      case 'borderline': return <Warning sx={{ color: COLORS.borderline }} />;
      case 'intermediate': return <Warning sx={{ color: COLORS.intermediate }} />;
      case 'high': return <Cancel sx={{ color: COLORS.high }} />;
      default: return <Info />;
    }
  };

  const getRiskDescription = (risk: number, category: string) => {
    if (category === 'low') {
      return `Your risk is low. Out of 100 people like you, fewer than ${Math.ceil(risk)} might develop cardiovascular disease in the next 10 years.`;
    } else if (category === 'borderline') {
      return `Your risk is borderline. Out of 100 people like you, about ${Math.ceil(risk)} might develop cardiovascular disease in the next 10 years.`;
    } else if (category === 'intermediate') {
      return `Your risk is intermediate. Out of 100 people like you, about ${Math.ceil(risk)} might develop cardiovascular disease in the next 10 years.`;
    } else {
      return `Your risk is high. Out of 100 people like you, about ${Math.ceil(risk)} or more might develop cardiovascular disease in the next 10 years.`;
    }
  };

  const formatStatin = (statin: string) => {
    switch (statin) {
      case 'none': return 'Not recommended';
      case 'moderate': return 'Moderate-intensity statin';
      case 'high': return 'High-intensity statin';
      default: return 'Consult physician';
    }
  };

  const getStatinColor = (statin: string) => {
    switch (statin) {
      case 'none': return 'default';
      case 'moderate': return 'warning';
      case 'high': return 'error';
      default: return 'default';
    }
  };

  // Sample data for risk comparison chart
  const comparisonData = [
    { age: '40-49', averageRisk: 5, yourRisk: ascvdRiskProfile.tenYearRisk },
    { age: '50-59', averageRisk: 10, yourRisk: ascvdRiskProfile.tenYearRisk },
    { age: '60-69', averageRisk: 18, yourRisk: ascvdRiskProfile.tenYearRisk },
    { age: '70-79', averageRisk: 25, yourRisk: ascvdRiskProfile.tenYearRisk },
  ];

  // Risk factors contribution (simplified)
  const riskContributors = [
    { factor: 'Age', contribution: 30, modifiable: false },
    { factor: 'Gender/Race', contribution: 20, modifiable: false },
    { factor: 'Blood Pressure', contribution: 25, modifiable: true },
    { factor: 'Cholesterol', contribution: 15, modifiable: true },
    { factor: 'Smoking', contribution: ascvdRiskProfile.smoker ? 10 : 0, modifiable: true },
    { factor: 'Diabetes', contribution: ascvdRiskProfile.diabetic ? 10 : 0, modifiable: true },
  ].filter(item => item.contribution > 0);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    setShareDialogOpen(true);
  };

  const handleRetakeAssessment = () => {
    navigate('/ascvd-assessment');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
              Your ASCVD Risk Assessment
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Calculated on {new Date(ascvdRiskProfile.calculatedAt).toLocaleDateString()}
            </Typography>
          </Box>
          <Box display="flex" gap={1}>
            <Button startIcon={<Print />} onClick={handlePrint}>
              Print
            </Button>
            <Button startIcon={<Share />} onClick={handleShare}>
              Share
            </Button>
            <Button variant="outlined" onClick={handleRetakeAssessment}>
              Retake Assessment
            </Button>
          </Box>
        </Box>

        <Grid container spacing={4}>
          {/* Main Risk Score */}
          <Grid item xs={12} lg={8}>
            <Paper sx={{ p: 4, textAlign: 'center', mb: 3 }}>
              <Box display="flex" justifyContent="center" alignItems="center" mb={2}>
                {getRiskIcon(ascvdRiskProfile.riskCategory)}
                <Typography variant="h3" sx={{ ml: 2, fontWeight: 700, color: getRiskColor(ascvdRiskProfile.riskCategory) }}>
                  {ascvdRiskProfile.tenYearRisk.toFixed(1)}%
                </Typography>
              </Box>
              
              <Typography variant="h5" sx={{ mb: 2 }}>
                10-Year ASCVD Risk
              </Typography>
              
              <Chip 
                label={ascvdRiskProfile.riskCategory.toUpperCase()} 
                size="large"
                sx={{ 
                  bgcolor: getRiskColor(ascvdRiskProfile.riskCategory),
                  color: 'white',
                  fontWeight: 'bold',
                  mb: 3
                }}
              />
              
              <Typography variant="body1" sx={{ mb: 3, maxWidth: 500, mx: 'auto' }}>
                {getRiskDescription(ascvdRiskProfile.tenYearRisk, ascvdRiskProfile.riskCategory)}
              </Typography>

              {/* Risk Visualization */}
              <Box sx={{ width: '100%', mb: 2 }}>
                <LinearProgress 
                  variant="determinate" 
                  value={Math.min(ascvdRiskProfile.tenYearRisk, 100)} 
                  sx={{ 
                    height: 12, 
                    borderRadius: 6,
                    bgcolor: 'grey.200',
                    '& .MuiLinearProgress-bar': {
                      bgcolor: getRiskColor(ascvdRiskProfile.riskCategory)
                    }
                  }}
                />
                <Box display="flex" justifyContent="space-between" mt={1}>
                  <Typography variant="caption">0%</Typography>
                  <Typography variant="caption">Low Risk</Typography>
                  <Typography variant="caption">High Risk</Typography>
                  <Typography variant="caption">50%+</Typography>
                </Box>
              </Box>
            </Paper>

            {/* Additional Risk Metrics */}
            {(ascvdRiskProfile.lifetimeRisk || ascvdRiskProfile.riskAge) && (
              <Grid container spacing={2} sx={{ mb: 3 }}>
                {ascvdRiskProfile.lifetimeRisk && (
                  <Grid item xs={12} sm={6}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="primary" sx={{ fontWeight: 600 }}>
                          {ascvdRiskProfile.lifetimeRisk}%
                        </Typography>
                        <Typography variant="subtitle1">Lifetime Risk</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Risk of developing ASCVD during your lifetime
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
                {ascvdRiskProfile.riskAge && (
                  <Grid item xs={12} sm={6}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" color="warning.main" sx={{ fontWeight: 600 }}>
                          {ascvdRiskProfile.riskAge}
                        </Typography>
                        <Typography variant="subtitle1">Risk Age</Typography>
                        <Typography variant="body2" color="text.secondary">
                          Age when average person has your risk level
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                )}
              </Grid>
            )}

            {/* Risk Factor Contribution Chart */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>Risk Factor Contribution</Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={riskContributors}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="factor" />
                  <YAxis />
                  <RechartsTooltip />
                  <Bar 
                    dataKey="contribution" 
                    fill={(entry: any) => entry.modifiable ? '#ff9800' : '#9e9e9e'}
                  />
                </BarChart>
              </ResponsiveContainer>
              <Typography variant="caption" color="text.secondary">
                Orange bars represent modifiable risk factors
              </Typography>
            </Paper>

            {/* Risk Enhancers */}
            {ascvdRiskProfile.riskEnhancers.length > 0 && (
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                  <Warning color="warning" sx={{ mr: 1 }} />
                  Risk-Enhancing Factors
                </Typography>
                <List>
                  {ascvdRiskProfile.riskEnhancers.map((enhancer, index) => (
                    <ListItem key={index}>
                      <ListItemIcon>
                        <TrendingUp color="warning" />
                      </ListItemIcon>
                      <ListItemText primary={enhancer} />
                    </ListItem>
                  ))}
                </List>
                <Alert severity="warning" sx={{ mt: 2 }}>
                  These factors may influence treatment decisions, especially for borderline or intermediate risk.
                </Alert>
              </Paper>
            )}
          </Grid>

          {/* Recommendations Sidebar */}
          <Grid item xs={12} lg={4}>
            {/* Treatment Recommendations */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                <Medication sx={{ mr: 1 }} />
                Treatment Recommendations
              </Typography>
              
              <Box mb={2}>
                <Typography variant="subtitle2" gutterBottom>Statin Therapy</Typography>
                <Chip 
                  label={formatStatin(ascvdRiskProfile.recommendations.statin)}
                  color={getStatinColor(ascvdRiskProfile.recommendations.statin) as any}
                  variant="outlined"
                />
              </Box>

              <Box mb={2}>
                <Typography variant="subtitle2" gutterBottom>Aspirin for Primary Prevention</Typography>
                <Chip 
                  label={ascvdRiskProfile.recommendations.aspirin ? 'Consider' : 'Not recommended'}
                  color={ascvdRiskProfile.recommendations.aspirin ? 'warning' : 'default'}
                  variant="outlined"
                />
              </Box>

              {ascvdRiskProfile.recommendations.bloodPressure && (
                <Box mb={2}>
                  <Typography variant="subtitle2" gutterBottom>Blood Pressure</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {ascvdRiskProfile.recommendations.bloodPressure}
                  </Typography>
                </Box>
              )}

              <Box mb={2}>
                <Typography variant="subtitle2" gutterBottom>Follow-up</Typography>
                <Typography variant="body2" color="text.secondary">
                  {ascvdRiskProfile.recommendations.followUp}
                </Typography>
              </Box>
            </Paper>

            {/* Lifestyle Recommendations */}
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                <FitnessCenter sx={{ mr: 1 }} />
                Lifestyle Modifications
              </Typography>
              <List dense>
                {ascvdRiskProfile.recommendations.lifestyle.map((recommendation, index) => (
                  <ListItem key={index}>
                    <ListItemIcon>
                      {recommendation.toLowerCase().includes('diet') ? <Restaurant /> : 
                       recommendation.toLowerCase().includes('activity') || recommendation.toLowerCase().includes('exercise') ? <FitnessCenter /> :
                       recommendation.toLowerCase().includes('tobacco') ? <SmokingRooms /> :
                       <CheckCircle />}
                    </ListItemIcon>
                    <ListItemText 
                      primary={recommendation}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>

            {/* Quick Actions */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>Next Steps</Typography>
              <Box display="flex" flexDirection="column" gap={1}>
                <Button 
                  variant="contained" 
                  startIcon={<LocalHospital />}
                  onClick={() => navigate('/business-directory?category=medical_centres')}
                >
                  Find Healthcare Providers
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<Assignment />}
                  onClick={() => navigate('/medications')}
                >
                  Manage Medications
                </Button>
                <Button 
                  variant="outlined" 
                  startIcon={<Timeline />}
                  onClick={() => navigate('/dashboard')}
                >
                  Track Health Metrics
                </Button>
              </Box>
            </Paper>
          </Grid>

          {/* Risk History */}
          {ascvdHistory.length > 1 && (
            <Grid item xs={12}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>Risk Assessment History</Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={ascvdHistory.slice().reverse()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="calculatedAt" 
                      tickFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <YAxis />
                    <RechartsTooltip 
                      labelFormatter={(date) => new Date(date).toLocaleDateString()}
                      formatter={(value: any) => [`${value}%`, '10-Year Risk']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="tenYearRisk" 
                      stroke="#1976d2" 
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
          )}

          {/* Detailed Assessment Data */}
          <Grid item xs={12}>
            <Accordion expanded={detailsExpanded} onChange={() => setDetailsExpanded(!detailsExpanded)}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="h6">Detailed Assessment Data</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Parameter</strong></TableCell>
                        <TableCell><strong>Value</strong></TableCell>
                        <TableCell><strong>Normal Range</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      <TableRow>
                        <TableCell>Age</TableCell>
                        <TableCell>{ascvdRiskProfile.age} years</TableCell>
                        <TableCell>N/A</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Gender</TableCell>
                        <TableCell>{ascvdRiskProfile.gender}</TableCell>
                        <TableCell>N/A</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Race</TableCell>
                        <TableCell>{ascvdRiskProfile.race.replace('_', ' ')}</TableCell>
                        <TableCell>N/A</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Total Cholesterol</TableCell>
                        <TableCell>{ascvdRiskProfile.totalCholesterol} mg/dL</TableCell>
                        <TableCell>&lt;200 mg/dL</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>HDL Cholesterol</TableCell>
                        <TableCell>{ascvdRiskProfile.hdlCholesterol} mg/dL</TableCell>
                        <TableCell>&gt;40 mg/dL (M), &gt;50 mg/dL (F)</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Systolic BP</TableCell>
                        <TableCell>{ascvdRiskProfile.systolicBP} mmHg</TableCell>
                        <TableCell>&lt;120 mmHg</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Diastolic BP</TableCell>
                        <TableCell>{ascvdRiskProfile.diastolicBP} mmHg</TableCell>
                        <TableCell>&lt;80 mmHg</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Hypertension Treatment</TableCell>
                        <TableCell>{ascvdRiskProfile.hypertensionTreatment ? 'Yes' : 'No'}</TableCell>
                        <TableCell>N/A</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Diabetes</TableCell>
                        <TableCell>{ascvdRiskProfile.diabetic ? 'Yes' : 'No'}</TableCell>
                        <TableCell>N/A</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Current Smoker</TableCell>
                        <TableCell>{ascvdRiskProfile.smoker ? 'Yes' : 'No'}</TableCell>
                        <TableCell>N/A</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </AccordionDetails>
            </Accordion>
          </Grid>
        </Grid>
      </motion.div>

      {/* Share Dialog */}
      <Dialog open={shareDialogOpen} onClose={() => setShareDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Share Assessment Results</DialogTitle>
        <DialogContent>
          <Typography variant="body1" paragraph>
            You can share your ASCVD risk assessment results with your healthcare provider or for your personal records.
          </Typography>
          <Alert severity="info" sx={{ mb: 2 }}>
            This report contains personal health information. Please share responsibly.
          </Alert>
          <Box display="flex" gap={1}>
            <Button variant="outlined" onClick={handlePrint}>
              Print PDF
            </Button>
            <Button variant="outlined" disabled>
              Email (Coming Soon)
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShareDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ASCVDResultsPage;