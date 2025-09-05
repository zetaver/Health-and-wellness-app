import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fab,
  Tabs,
  Tab,
  LinearProgress,
  Alert,
  InputAdornment,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  DirectionsWalk,
  Hotel,
  LocalDrink,
  MonitorWeight,
  Favorite,
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  Edit,
  Delete,
  Timeline,
  Today,
  CalendarMonth,
  GpsFixed,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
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
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { format, subDays, startOfDay } from 'date-fns';

import { RootState } from '@store/index';
import { addMetric, updateGoal, addGoal } from '@store/slices/healthSlice';
import { HealthMetric, HealthGoal } from '@types/index';

interface MetricFormData {
  type: 'steps' | 'sleep' | 'weight' | 'hydration' | 'blood_pressure' | 'heart_rate';
  value: number;
  systolicBP?: number;
  diastolicBP?: number;
  notes?: string;
}

const validationSchema = yup.object({
  type: yup.string().required('Metric type is required'),
  value: yup.number().required('Value is required').min(0),
  systolicBP: yup.number().when('type', {
    is: 'blood_pressure',
    then: (schema) => schema.required('Systolic BP is required').min(70).max(250),
    otherwise: (schema) => schema.notRequired(),
  }),
  diastolicBP: yup.number().when('type', {
    is: 'blood_pressure',
    then: (schema) => schema.required('Diastolic BP is required').min(40).max(150),
    otherwise: (schema) => schema.notRequired(),
  }),
  notes: yup.string().max(200, 'Notes must be less than 200 characters'),
});

const METRIC_CONFIGS = {
  steps: {
    label: 'Steps',
    unit: 'steps',
    icon: <DirectionsWalk />,
    color: '#1976d2',
    defaultGoal: 10000,
    max: 50000,
  },
  sleep: {
    label: 'Sleep',
    unit: 'hours',
    icon: <Hotel />,
    color: '#9c27b0',
    defaultGoal: 8,
    max: 12,
  },
  weight: {
    label: 'Weight',
    unit: 'kg',
    icon: <MonitorWeight />,
    color: '#ff9800',
    defaultGoal: 70,
    max: 200,
  },
  hydration: {
    label: 'Water Intake',
    unit: 'ml',
    icon: <LocalDrink />,
    color: '#2196f3',
    defaultGoal: 2000,
    max: 5000,
  },
  blood_pressure: {
    label: 'Blood Pressure',
    unit: 'mmHg',
    icon: <Favorite />,
    color: '#f44336',
    defaultGoal: 120,
    max: 250,
  },
  heart_rate: {
    label: 'Heart Rate',
    unit: 'bpm',
    icon: <Favorite />,
    color: '#e91e63',
    defaultGoal: 70,
    max: 200,
  },
};

const HealthTrackingPage: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { metrics, goals } = useSelector((state: RootState) => state.health);

  const [activeTab, setActiveTab] = useState(0);
  const [addMetricOpen, setAddMetricOpen] = useState(false);
  const [selectedMetricType, setSelectedMetricType] = useState<string>('steps');
  const [viewPeriod, setViewPeriod] = useState<'7' | '30' | '90'>('7');

  const { control, handleSubmit, watch, reset, formState: { errors } } = useForm<MetricFormData>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      type: 'steps',
      value: 0,
      notes: '',
    },
  });

  const watchedType = watch('type');

  // Generate sample data for last 7 days
  const generateChartData = (metricType: string, days: number) => {
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateString = format(date, 'MMM dd');
      
      // Find actual metric for this date or generate sample data
      const actualMetric = metrics.find(m => 
        m.type === metricType && 
        format(new Date(m.timestamp), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
      );

      let value = actualMetric?.value || 0;
      
      // Generate sample data if no actual data
      if (!actualMetric) {
        switch (metricType) {
          case 'steps':
            value = Math.floor(Math.random() * 5000) + 6000;
            break;
          case 'sleep':
            value = Math.random() * 2 + 6.5;
            break;
          case 'weight':
            value = 70 + Math.random() * 2 - 1;
            break;
          case 'hydration':
            value = Math.floor(Math.random() * 500) + 1500;
            break;
          case 'blood_pressure':
            value = Math.floor(Math.random() * 20) + 110;
            break;
          case 'heart_rate':
            value = Math.floor(Math.random() * 20) + 65;
            break;
        }
      }

      data.push({
        date: dateString,
        value: Math.round(value * 10) / 10,
        goal: METRIC_CONFIGS[metricType as keyof typeof METRIC_CONFIGS].defaultGoal,
      });
    }
    return data;
  };

  const onSubmitMetric = (data: MetricFormData) => {
    const metric: HealthMetric = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user?.id || '',
      type: data.type,
      value: data.type === 'blood_pressure' ? data.systolicBP! : data.value,
      timestamp: new Date().toISOString(),
      notes: data.notes,
      goalValue: goals.find(g => g.type === data.type)?.targetValue,
      unit: METRIC_CONFIGS[data.type].unit,
      systolicBP: data.systolicBP,
      diastolicBP: data.diastolicBP,
    };

    dispatch(addMetric(metric));
    setAddMetricOpen(false);
    reset();
  };

  const getTodayMetrics = () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return metrics.filter(m => 
      format(new Date(m.timestamp), 'yyyy-MM-dd') === today
    );
  };

  const getProgress = (metricType: string) => {
    const todayMetrics = getTodayMetrics().filter(m => m.type === metricType);
    const goal = goals.find(g => g.type === metricType);
    const todayValue = todayMetrics.reduce((sum, m) => sum + m.value, 0);
    
    if (!goal) return 0;
    return Math.min((todayValue / goal.targetValue) * 100, 100);
  };

  const getMetricTrend = (metricType: string) => {
    const recentMetrics = metrics
      .filter(m => m.type === metricType)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 7);

    if (recentMetrics.length < 2) return 'stable';

    const latest = recentMetrics[0].value;
    const previous = recentMetrics[1].value;
    const change = ((latest - previous) / previous) * 100;

    if (change > 5) return 'up';
    if (change < -5) return 'down';
    return 'stable';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp color="success" />;
      case 'down': return <TrendingDown color="error" />;
      default: return <TrendingFlat color="action" />;
    }
  };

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
              Health Tracking
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Monitor your daily health metrics and track progress toward your goals
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setAddMetricOpen(true)}
          >
            Add Metric
          </Button>
        </Box>

        {/* Today's Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {Object.entries(METRIC_CONFIGS).map(([key, config]) => {
            const progress = getProgress(key);
            const trend = getMetricTrend(key);
            const todayValue = getTodayMetrics()
              .filter(m => m.type === key)
              .reduce((sum, m) => sum + m.value, 0);
            const goal = goals.find(g => g.type === key)?.targetValue || config.defaultGoal;

            return (
              <Grid item xs={12} sm={6} lg={2} key={key}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: Object.keys(METRIC_CONFIGS).indexOf(key) * 0.1 }}
                >
                  <Card className="health-metric-card">
                    <CardContent sx={{ pb: 1 }}>
                      <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                        <Box sx={{ color: config.color }}>
                          {config.icon}
                        </Box>
                        {getTrendIcon(trend)}
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                        {key === 'blood_pressure' ? 
                          `${todayValue || '--'}/${getTodayMetrics().find(m => m.type === key)?.diastolicBP || '--'}` :
                          todayValue.toLocaleString()
                        }
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                        {config.label} ({config.unit})
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={progress}
                        sx={{
                          height: 4,
                          borderRadius: 2,
                          bgcolor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: config.color,
                          },
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                        Goal: {goal.toLocaleString()} {config.unit}
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            );
          })}
        </Grid>

        {/* Tabs for different views */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab icon={<Timeline />} label="Trends" />
            <Tab icon={<Today />} label="Today" />
            <Tab icon={<GpsFixed />} label="Goals" />
          </Tabs>
        </Paper>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 0 && (
            <motion.div
              key="trends"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Charts */}
              <Grid container spacing={3}>
                {Object.entries(METRIC_CONFIGS).map(([key, config]) => {
                  const chartData = generateChartData(key, parseInt(viewPeriod));
                  
                  return (
                    <Grid item xs={12} lg={6} key={key}>
                      <Paper sx={{ p: 3 }}>
                        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                          <Typography variant="h6" display="flex" alignItems="center">
                            <Box sx={{ color: config.color, mr: 1 }}>
                              {config.icon}
                            </Box>
                            {config.label}
                          </Typography>
                          <FormControl size="small" sx={{ minWidth: 80 }}>
                            <Select
                              value={viewPeriod}
                              onChange={(e) => setViewPeriod(e.target.value as any)}
                            >
                              <MenuItem value="7">7d</MenuItem>
                              <MenuItem value="30">30d</MenuItem>
                              <MenuItem value="90">90d</MenuItem>
                            </Select>
                          </FormControl>
                        </Box>
                        <ResponsiveContainer width="100%" height={250}>
                          <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" fontSize={12} />
                            <YAxis fontSize={12} />
                            <RechartsTooltip />
                            <Line
                              type="monotone"
                              dataKey="value"
                              stroke={config.color}
                              strokeWidth={2}
                              dot={{ fill: config.color }}
                            />
                            <Line
                              type="monotone"
                              dataKey="goal"
                              stroke="#ccc"
                              strokeDasharray="3 3"
                              dot={false}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </motion.div>
          )}

          {activeTab === 1 && (
            <motion.div
              key="today"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Today's Metrics - {format(new Date(), 'EEEE, MMMM do')}
                </Typography>
                {getTodayMetrics().length === 0 ? (
                  <Alert severity="info">
                    No metrics recorded today. Start tracking by adding your first metric!
                  </Alert>
                ) : (
                  <Grid container spacing={2}>
                    {getTodayMetrics().map((metric) => (
                      <Grid item xs={12} sm={6} md={4} key={metric.id}>
                        <Card variant="outlined">
                          <CardContent>
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                              <Box>
                                <Typography variant="subtitle2">
                                  {METRIC_CONFIGS[metric.type].label}
                                </Typography>
                                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                  {metric.type === 'blood_pressure' ? 
                                    `${metric.value}/${metric.diastolicBP}` :
                                    metric.value
                                  } {metric.unit}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {format(new Date(metric.timestamp), 'HH:mm')}
                                </Typography>
                              </Box>
                              <Box sx={{ color: METRIC_CONFIGS[metric.type].color }}>
                                {METRIC_CONFIGS[metric.type].icon}
                              </Box>
                            </Box>
                            {metric.notes && (
                              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                {metric.notes}
                              </Typography>
                            )}
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Paper>
            </motion.div>
          )}

          {activeTab === 2 && (
            <motion.div
              key="goals"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Health Goals
                </Typography>
                <Grid container spacing={3}>
                  {Object.entries(METRIC_CONFIGS).map(([key, config]) => {
                    const goal = goals.find(g => g.type === key);
                    const progress = getProgress(key);
                    
                    return (
                      <Grid item xs={12} sm={6} md={4} key={key}>
                        <Card variant="outlined">
                          <CardContent>
                            <Box display="flex" alignItems="center" justifyContent="between" mb={2}>
                              <Box sx={{ color: config.color, mr: 2 }}>
                                {config.icon}
                              </Box>
                              <Box flex={1}>
                                <Typography variant="subtitle1" fontWeight={600}>
                                  {config.label}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  Target: {goal?.targetValue || config.defaultGoal} {config.unit}/day
                                </Typography>
                              </Box>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={progress}
                              sx={{
                                height: 8,
                                borderRadius: 4,
                                mb: 1,
                                '& .MuiLinearProgress-bar': {
                                  bgcolor: config.color,
                                },
                              }}
                            />
                            <Typography variant="body2" color="text.secondary">
                              {Math.round(progress)}% complete today
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              </Paper>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add Metric Dialog */}
        <Dialog open={addMetricOpen} onClose={() => setAddMetricOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Add Health Metric</DialogTitle>
          <form onSubmit={handleSubmit(onSubmitMetric)}>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Metric Type</InputLabel>
                    <Controller
                      name="type"
                      control={control}
                      render={({ field }) => (
                        <Select {...field} label="Metric Type">
                          {Object.entries(METRIC_CONFIGS).map(([key, config]) => (
                            <MenuItem key={key} value={key}>
                              <Box display="flex" alignItems="center">
                                <Box sx={{ color: config.color, mr: 1 }}>
                                  {config.icon}
                                </Box>
                                {config.label}
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      )}
                    />
                  </FormControl>
                </Grid>

                {watchedType === 'blood_pressure' ? (
                  <>
                    <Grid item xs={6}>
                      <Controller
                        name="systolicBP"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            fullWidth
                            label="Systolic BP"
                            type="number"
                            error={!!errors.systolicBP}
                            helperText={errors.systolicBP?.message}
                            InputProps={{
                              endAdornment: <InputAdornment position="end">mmHg</InputAdornment>
                            }}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <Controller
                        name="diastolicBP"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            fullWidth
                            label="Diastolic BP"
                            type="number"
                            error={!!errors.diastolicBP}
                            helperText={errors.diastolicBP?.message}
                            InputProps={{
                              endAdornment: <InputAdornment position="end">mmHg</InputAdornment>
                            }}
                          />
                        )}
                      />
                    </Grid>
                  </>
                ) : (
                  <Grid item xs={12}>
                    <Controller
                      name="value"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Value"
                          type="number"
                          error={!!errors.value}
                          helperText={errors.value?.message}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                {METRIC_CONFIGS[watchedType as keyof typeof METRIC_CONFIGS]?.unit}
                              </InputAdornment>
                            )
                          }}
                        />
                      )}
                    />
                  </Grid>
                )}

                <Grid item xs={12}>
                  <Controller
                    name="notes"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Notes (optional)"
                        multiline
                        rows={2}
                        error={!!errors.notes}
                        helperText={errors.notes?.message}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setAddMetricOpen(false)}>Cancel</Button>
              <Button type="submit" variant="contained">Add Metric</Button>
            </DialogActions>
          </form>
        </Dialog>
      </motion.div>
    </Container>
  );
};

export default HealthTrackingPage;