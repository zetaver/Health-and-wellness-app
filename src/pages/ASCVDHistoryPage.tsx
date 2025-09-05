import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  Alert,
  Divider,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Visibility,
  Assessment,
  Timeline,
  CalendarToday,
  CompareArrows,
  Download,
  Share,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  ReferenceLine,
} from 'recharts';
import { format, parseISO, differenceInDays, subMonths, subYears } from 'date-fns';

import { RootState } from '@store/index';
import { ASCVDRiskProfile } from '@types/index';
import ASCVDRiskWidget from '@components/ASCVDRiskWidget';

type ViewMode = 'chart' | 'table' | 'comparison';
type TimeFrame = '6m' | '1y' | '2y' | 'all';

const RISK_COLORS = {
  low: '#4caf50',
  borderline: '#ff9800',
  intermediate: '#ff5722',
  high: '#f44336'
};

const ASCVDHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { ascvdHistory, ascvdRiskProfile } = useSelector((state: RootState) => state.health);
  const { user } = useSelector((state: RootState) => state.auth);

  const [viewMode, setViewMode] = useState<ViewMode>('chart');
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('1y');
  const [selectedComparison, setSelectedComparison] = useState<string[]>([]);

  const filteredHistory = useMemo(() => {
    if (!ascvdHistory.length) return [];

    const now = new Date();
    let startDate: Date;

    switch (timeFrame) {
      case '6m':
        startDate = subMonths(now, 6);
        break;
      case '1y':
        startDate = subYears(now, 1);
        break;
      case '2y':
        startDate = subYears(now, 2);
        break;
      default:
        return ascvdHistory;
    }

    return ascvdHistory.filter(assessment => 
      new Date(assessment.calculatedAt) >= startDate
    ).sort((a, b) => new Date(a.calculatedAt).getTime() - new Date(b.calculatedAt).getTime());
  }, [ascvdHistory, timeFrame]);

  const chartData = useMemo(() => {
    return filteredHistory.map(assessment => ({
      date: format(parseISO(assessment.calculatedAt), 'MMM dd, yyyy'),
      risk: assessment.tenYearRisk,
      riskCategory: assessment.riskCategory,
      systolic: assessment.systolicBP,
      diastolic: assessment.diastolicBP,
      totalCholesterol: assessment.totalCholesterol,
      hdlCholesterol: assessment.hdlCholesterol,
    }));
  }, [filteredHistory]);

  const riskTrend = useMemo(() => {
    if (filteredHistory.length < 2) return 'stable';
    
    const recent = filteredHistory[filteredHistory.length - 1];
    const previous = filteredHistory[filteredHistory.length - 2];
    
    const change = recent.tenYearRisk - previous.tenYearRisk;
    
    if (change > 1) return 'increasing';
    if (change < -1) return 'decreasing';
    return 'stable';
  }, [filteredHistory]);

  const getTrendIcon = () => {
    switch (riskTrend) {
      case 'increasing':
        return <TrendingUp color="error" />;
      case 'decreasing':
        return <TrendingDown color="success" />;
      default:
        return <TrendingFlat color="action" />;
    }
  };

  const getTrendMessage = () => {
    switch (riskTrend) {
      case 'increasing':
        return 'Your cardiovascular risk has increased since your last assessment. Consider discussing this with your healthcare provider.';
      case 'decreasing':
        return 'Great news! Your cardiovascular risk has decreased since your last assessment. Keep up the good work!';
      default:
        return 'Your cardiovascular risk has remained stable since your last assessment.';
    }
  };

  const handleComparisonSelect = (assessmentId: string) => {
    setSelectedComparison(prev => {
      if (prev.includes(assessmentId)) {
        return prev.filter(id => id !== assessmentId);
      }
      if (prev.length >= 2) {
        return [prev[1], assessmentId];
      }
      return [...prev, assessmentId];
    });
  };

  if (!ascvdHistory.length) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 2 }}>
          ASCVD Risk History
        </Typography>
        <Alert severity="info" sx={{ mb: 3 }}>
          No risk assessments found. Complete your first ASCVD risk assessment to start tracking your cardiovascular health over time.
        </Alert>
        <Button
          variant="contained"
          size="large"
          onClick={() => navigate('/ascvd-assessment')}
        >
          Start Your First Assessment
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
              ASCVD Risk History
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Track your cardiovascular risk over time and monitor progress
            </Typography>
          </Box>
          <Box display="flex" gap={1}>
            <Button startIcon={<Download />} disabled>
              Export Data
            </Button>
            <Button startIcon={<Share />} disabled>
              Share Report
            </Button>
          </Box>
        </Box>

        {/* Current Risk and Trend Summary */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={8}>
            {ascvdRiskProfile && (
              <ASCVDRiskWidget riskProfile={ascvdRiskProfile} compact={false} showDetails={false} />
            )}
          </Grid>
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  {getTrendIcon()}
                  <Typography variant="h6" sx={{ ml: 1, fontWeight: 600 }}>
                    Risk Trend
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {getTrendMessage()}
                </Typography>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2">Total Assessments</Typography>
                  <Typography variant="body2" fontWeight={600}>{ascvdHistory.length}</Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2">First Assessment</Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {format(parseISO(ascvdHistory[ascvdHistory.length - 1].calculatedAt), 'MMM yyyy')}
                  </Typography>
                </Box>
                <Box display="flex" justifyContent="space-between">
                  <Typography variant="body2">Latest Assessment</Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {format(parseISO(ascvdHistory[0].calculatedAt), 'MMM yyyy')}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Controls */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item>
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={(_, value) => value && setViewMode(value)}
                size="small"
              >
                <ToggleButton value="chart">
                  <Timeline sx={{ mr: 1 }} />
                  Chart View
                </ToggleButton>
                <ToggleButton value="table">
                  <Assessment sx={{ mr: 1 }} />
                  Table View
                </ToggleButton>
                <ToggleButton value="comparison">
                  <CompareArrows sx={{ mr: 1 }} />
                  Compare
                </ToggleButton>
              </ToggleButtonGroup>
            </Grid>
            <Grid item>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Time Frame</InputLabel>
                <Select
                  value={timeFrame}
                  label="Time Frame"
                  onChange={(e) => setTimeFrame(e.target.value as TimeFrame)}
                >
                  <MenuItem value="6m">Last 6 Months</MenuItem>
                  <MenuItem value="1y">Last Year</MenuItem>
                  <MenuItem value="2y">Last 2 Years</MenuItem>
                  <MenuItem value="all">All Time</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Paper>

        {/* Chart View */}
        {viewMode === 'chart' && (
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              ASCVD Risk Over Time
            </Typography>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis 
                  label={{ value: '10-Year Risk (%)', angle: -90, position: 'insideLeft' }}
                />
                <RechartsTooltip 
                  formatter={(value: any, name: string) => [
                    `${value}%`, 
                    name === 'risk' ? '10-Year ASCVD Risk' : name
                  ]}
                />
                <ReferenceLine y={5} stroke="#ff9800" strokeDasharray="3 3" label="Borderline Risk" />
                <ReferenceLine y={7.5} stroke="#ff5722" strokeDasharray="3 3" label="Intermediate Risk" />
                <ReferenceLine y={20} stroke="#f44336" strokeDasharray="3 3" label="High Risk" />
                <Line 
                  type="monotone" 
                  dataKey="risk" 
                  stroke="#1976d2" 
                  strokeWidth={3}
                  dot={{ fill: '#1976d2', strokeWidth: 2, r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        )}

        {/* Table View */}
        {viewMode === 'table' && (
          <Paper sx={{ overflow: 'hidden' }}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Date</TableCell>
                    <TableCell>10-Year Risk</TableCell>
                    <TableCell>Risk Category</TableCell>
                    <TableCell>Blood Pressure</TableCell>
                    <TableCell>Total Cholesterol</TableCell>
                    <TableCell>HDL Cholesterol</TableCell>
                    <TableCell>Risk Enhancers</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredHistory.map((assessment) => (
                    <TableRow key={assessment.id} hover>
                      <TableCell>
                        {format(parseISO(assessment.calculatedAt), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <Typography variant="body2" fontWeight={600}>
                            {assessment.tenYearRisk.toFixed(1)}%
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={assessment.riskCategory.toUpperCase()}
                          size="small"
                          sx={{
                            bgcolor: RISK_COLORS[assessment.riskCategory],
                            color: 'white',
                            fontWeight: 'bold'
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        {assessment.systolicBP}/{assessment.diastolicBP} mmHg
                      </TableCell>
                      <TableCell>
                        {assessment.totalCholesterol} mg/dL
                      </TableCell>
                      <TableCell>
                        {assessment.hdlCholesterol} mg/dL
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {assessment.riskEnhancers.length}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={1}>
                          <Tooltip title="View Details">
                            <IconButton 
                              size="small"
                              onClick={() => {
                                // Navigate to results with this assessment ID
                                // For now, just navigate to results page
                                navigate('/ascvd-results');
                              }}
                            >
                              <Visibility />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Compare">
                            <IconButton 
                              size="small"
                              color={selectedComparison.includes(assessment.id) ? 'primary' : 'default'}
                              onClick={() => handleComparisonSelect(assessment.id)}
                            >
                              <CompareArrows />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        )}

        {/* Comparison View */}
        {viewMode === 'comparison' && (
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Compare Assessments
            </Typography>
            {selectedComparison.length === 0 && (
              <Alert severity="info">
                Select up to 2 assessments from the table view to compare them side by side.
              </Alert>
            )}
            {selectedComparison.length > 0 && (
              <Grid container spacing={3}>
                {selectedComparison.map((assessmentId) => {
                  const assessment = ascvdHistory.find(a => a.id === assessmentId);
                  if (!assessment) return null;
                  
                  return (
                    <Grid item xs={12} md={6} key={assessmentId}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            {format(parseISO(assessment.calculatedAt), 'MMM dd, yyyy')}
                          </Typography>
                          <Box display="flex" alignItems="center" mb={2}>
                            <Typography variant="h4" sx={{ 
                              fontWeight: 700, 
                              color: RISK_COLORS[assessment.riskCategory],
                              mr: 2 
                            }}>
                              {assessment.tenYearRisk.toFixed(1)}%
                            </Typography>
                            <Chip
                              label={assessment.riskCategory.toUpperCase()}
                              size="small"
                              sx={{
                                bgcolor: RISK_COLORS[assessment.riskCategory],
                                color: 'white',
                                fontWeight: 'bold'
                              }}
                            />
                          </Box>
                          <Divider sx={{ my: 2 }} />
                          <Box display="flex" justifyContent="space-between" mb={1}>
                            <Typography variant="body2">Blood Pressure</Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {assessment.systolicBP}/{assessment.diastolicBP} mmHg
                            </Typography>
                          </Box>
                          <Box display="flex" justifyContent="space-between" mb={1}>
                            <Typography variant="body2">Total Cholesterol</Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {assessment.totalCholesterol} mg/dL
                            </Typography>
                          </Box>
                          <Box display="flex" justifyContent="space-between" mb={1}>
                            <Typography variant="body2">HDL Cholesterol</Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {assessment.hdlCholesterol} mg/dL
                            </Typography>
                          </Box>
                          <Box display="flex" justifyContent="space-between" mb={1}>
                            <Typography variant="body2">Smoking</Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {assessment.smoker ? 'Yes' : 'No'}
                            </Typography>
                          </Box>
                          <Box display="flex" justifyContent="space-between" mb={1}>
                            <Typography variant="body2">Diabetes</Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {assessment.diabetic ? 'Yes' : 'No'}
                            </Typography>
                          </Box>
                          <Box display="flex" justifyContent="space-between">
                            <Typography variant="body2">Risk Enhancers</Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {assessment.riskEnhancers.length}
                            </Typography>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Paper>
        )}

        {/* Action Buttons */}
        <Box display="flex" gap={2} mt={4}>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/ascvd-assessment')}
          >
            Take New Assessment
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </Button>
        </Box>
      </motion.div>
    </Container>
  );
};

export default ASCVDHistoryPage;