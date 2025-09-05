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
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  Switch,
  Avatar,
  Divider,
  Alert,
  Tabs,
  Tab,
  Badge,
  CircularProgress,
  LinearProgress,
  Tooltip,
  Menu,
  MenuList,
  MenuItem as MenuItemComponent,
} from '@mui/material';
import {
  Add as AddIcon,
  Medication as MedicationIcon,
  AccessTime,
  CheckCircle,
  Cancel,
  Edit,
  Delete,
  NotificationsActive,
  Schedule,
  TrendingUp,
  Assessment,
  FileDownload,
  PhotoCamera,
  MoreVert,
  Alarm,
  Today,
  CalendarMonth,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { format, addDays, differenceInHours, isSameDay, startOfDay } from 'date-fns';

import { RootState } from '@store/index';
import { Medication, AdherenceEntry } from '@types/index';

interface MedicationFormData {
  name: string;
  dosage: string;
  frequency: 'once_daily' | 'twice_daily' | 'three_times' | 'four_times' | 'as_needed' | 'custom';
  customTimes: string[];
  notes?: string;
  startDate: string;
  endDate?: string;
}

const validationSchema = yup.object({
  name: yup.string().required('Medication name is required').min(2, 'Name must be at least 2 characters'),
  dosage: yup.string().required('Dosage is required'),
  frequency: yup.string().required('Frequency is required'),
  customTimes: yup.array().when('frequency', {
    is: 'custom',
    then: (schema) => schema.min(1, 'At least one time is required for custom frequency'),
    otherwise: (schema) => schema.notRequired(),
  }),
  notes: yup.string().max(500, 'Notes must be less than 500 characters'),
  startDate: yup.string().required('Start date is required'),
});

const FREQUENCY_OPTIONS = {
  once_daily: { label: 'Once daily', times: ['08:00'] },
  twice_daily: { label: 'Twice daily', times: ['08:00', '20:00'] },
  three_times: { label: 'Three times daily', times: ['08:00', '14:00', '20:00'] },
  four_times: { label: 'Four times daily', times: ['08:00', '12:00', '16:00', '20:00'] },
  as_needed: { label: 'As needed', times: [] },
  custom: { label: 'Custom schedule', times: [] },
};

const ADHERENCE_COLORS = {
  excellent: '#4caf50',
  good: '#8bc34a',
  fair: '#ff9800',
  poor: '#f44336',
};

const MedicationsPage: React.FC = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Mock medications data - in real app this would come from Redux store
  const [medications, setMedications] = useState<Medication[]>([
    {
      id: '1',
      userId: user?.id || '',
      name: 'Lisinopril',
      dosage: '10mg',
      frequency: 'once_daily',
      reminderTimes: ['08:00'],
      notes: 'Take with water, avoid potassium supplements',
      createdAt: new Date().toISOString(),
      adherenceLog: [],
      isActive: true,
    },
    {
      id: '2',
      userId: user?.id || '',
      name: 'Metformin',
      dosage: '500mg',
      frequency: 'twice_daily',
      reminderTimes: ['08:00', '20:00'],
      notes: 'Take with meals to reduce stomach upset',
      createdAt: new Date().toISOString(),
      adherenceLog: [],
      isActive: true,
    },
  ]);

  const [activeTab, setActiveTab] = useState(0);
  const [addMedicationOpen, setAddMedicationOpen] = useState(false);
  const [selectedMedication, setSelectedMedication] = useState<Medication | null>(null);
  const [customTimes, setCustomTimes] = useState<string[]>(['08:00']);

  const { control, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<MedicationFormData>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      name: '',
      dosage: '',
      frequency: 'once_daily',
      customTimes: ['08:00'],
      notes: '',
      startDate: format(new Date(), 'yyyy-MM-dd'),
    },
  });

  const watchedFrequency = watch('frequency');

  // Generate mock adherence data
  const generateAdherenceData = (medication: Medication) => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = addDays(new Date(), -i);
      const adherenceRate = Math.random() * 30 + 70; // 70-100% adherence
      data.push({
        date: format(date, 'MMM dd'),
        adherence: Math.round(adherenceRate),
        taken: Math.floor((adherenceRate / 100) * medication.reminderTimes.length),
        scheduled: medication.reminderTimes.length,
      });
    }
    return data;
  };

  const calculateOverallAdherence = () => {
    const activeMeds = medications.filter(m => m.isActive);
    if (activeMeds.length === 0) return 0;
    
    // Mock calculation - in real app would use actual adherence data
    return Math.round(Math.random() * 20 + 75); // 75-95%
  };

  const getTodaysReminders = () => {
    const today = new Date();
    const reminders = [];
    
    medications.filter(m => m.isActive).forEach(med => {
      med.reminderTimes.forEach(time => {
        const [hours, minutes] = time.split(':').map(Number);
        const reminderTime = new Date();
        reminderTime.setHours(hours, minutes, 0, 0);
        
        // Mock status - in real app would check adherence log
        const status = Math.random() > 0.3 ? 'pending' : 'taken';
        
        reminders.push({
          id: `${med.id}-${time}`,
          medicationId: med.id,
          medicationName: med.name,
          dosage: med.dosage,
          scheduledTime: reminderTime.toISOString(),
          status,
        });
      });
    });
    
    return reminders.sort((a, b) => 
      new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime()
    );
  };

  const getAdherenceLevel = (percentage: number) => {
    if (percentage >= 95) return 'excellent';
    if (percentage >= 80) return 'good';
    if (percentage >= 60) return 'fair';
    return 'poor';
  };

  const onSubmitMedication = (data: MedicationFormData) => {
    const reminderTimes = data.frequency === 'custom' 
      ? data.customTimes 
      : FREQUENCY_OPTIONS[data.frequency].times;

    const newMedication: Medication = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user?.id || '',
      name: data.name,
      dosage: data.dosage,
      frequency: data.frequency,
      reminderTimes,
      notes: data.notes,
      createdAt: new Date().toISOString(),
      adherenceLog: [],
      isActive: true,
    };

    setMedications(prev => [...prev, newMedication]);
    setAddMedicationOpen(false);
    reset();
    setCustomTimes(['08:00']);
  };

  const addCustomTime = () => {
    setCustomTimes(prev => [...prev, '12:00']);
  };

  const removeCustomTime = (index: number) => {
    setCustomTimes(prev => prev.filter((_, i) => i !== index));
  };

  const updateCustomTime = (index: number, time: string) => {
    setCustomTimes(prev => prev.map((t, i) => i === index ? time : t));
  };

  const deleteMedication = (id: string) => {
    setMedications(prev => prev.filter(m => m.id !== id));
  };

  const toggleMedication = (id: string) => {
    setMedications(prev => prev.map(m => 
      m.id === id ? { ...m, isActive: !m.isActive } : m
    ));
  };

  const adherenceData = [
    { name: 'Taken', value: 85, color: ADHERENCE_COLORS.excellent },
    { name: 'Missed', value: 15, color: ADHERENCE_COLORS.poor },
  ];

  const todaysReminders = getTodaysReminders();
  const overallAdherence = calculateOverallAdherence();
  const adherenceLevel = getAdherenceLevel(overallAdherence);

  useEffect(() => {
    if (watchedFrequency === 'custom') {
      setValue('customTimes', customTimes);
    }
  }, [watchedFrequency, customTimes, setValue]);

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
              Medications
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Manage your medications, track adherence, and never miss a dose
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setAddMedicationOpen(true)}
          >
            Add Medication
          </Button>
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Box sx={{ position: 'relative', display: 'inline-block', mb: 2 }}>
                  <CircularProgress
                    variant="determinate"
                    value={overallAdherence}
                    size={80}
                    thickness={4}
                    sx={{
                      color: ADHERENCE_COLORS[adherenceLevel],
                    }}
                  />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    <Typography variant="h6" fontWeight={600}>
                      {overallAdherence}%
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="subtitle1" fontWeight={600}>
                  Overall Adherence
                </Typography>
                <Chip
                  label={adherenceLevel.toUpperCase()}
                  size="small"
                  sx={{
                    bgcolor: ADHERENCE_COLORS[adherenceLevel],
                    color: 'white',
                    fontWeight: 'bold',
                    mt: 1,
                  }}
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <MedicationIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                <Typography variant="h4" fontWeight={600} color="primary.main">
                  {medications.filter(m => m.isActive).length}
                </Typography>
                <Typography variant="subtitle1">
                  Active Medications
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Badge 
                  badgeContent={todaysReminders.filter(r => r.status === 'pending').length} 
                  color="error"
                  sx={{ mb: 2 }}
                >
                  <NotificationsActive sx={{ fontSize: 48, color: 'warning.main' }} />
                </Badge>
                <Typography variant="h4" fontWeight={600} color="warning.main">
                  {todaysReminders.length}
                </Typography>
                <Typography variant="subtitle1">
                  Today's Reminders
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <TrendingUp sx={{ fontSize: 48, color: 'success.main', mb: 2 }} />
                <Typography variant="h4" fontWeight={600} color="success.main">
                  7
                </Typography>
                <Typography variant="subtitle1">
                  Day Streak
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab icon={<MedicationIcon />} label="My Medications" />
            <Tab icon={<Schedule />} label="Today's Schedule" />
            <Tab icon={<Assessment />} label="Adherence Report" />
          </Tabs>
        </Paper>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 0 && (
            <motion.div
              key="medications"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Grid container spacing={3}>
                {medications.map((medication) => (
                  <Grid item xs={12} md={6} lg={4} key={medication.id}>
                    <Card variant="outlined">
                      <CardHeader
                        avatar={
                          <Avatar sx={{ bgcolor: medication.isActive ? 'primary.main' : 'grey.400' }}>
                            <MedicationIcon />
                          </Avatar>
                        }
                        title={medication.name}
                        subheader={`${medication.dosage} - ${FREQUENCY_OPTIONS[medication.frequency]?.label || medication.frequency}`}
                        action={
                          <IconButton size="small">
                            <MoreVert />
                          </IconButton>
                        }
                      />
                      <CardContent>
                        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                          <Typography variant="body2" color="text.secondary">
                            Status
                          </Typography>
                          <Chip
                            label={medication.isActive ? 'Active' : 'Inactive'}
                            size="small"
                            color={medication.isActive ? 'success' : 'default'}
                          />
                        </Box>

                        <Box mb={2}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Reminder Times
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={1}>
                            {medication.reminderTimes.map((time, index) => (
                              <Chip
                                key={index}
                                label={time}
                                size="small"
                                variant="outlined"
                                icon={<AccessTime />}
                              />
                            ))}
                          </Box>
                        </Box>

                        {medication.notes && (
                          <Box mb={2}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              Notes
                            </Typography>
                            <Typography variant="body2">
                              {medication.notes}
                            </Typography>
                          </Box>
                        )}

                        <Box display="flex" gap={1}>
                          <Button size="small" startIcon={<Edit />}>
                            Edit
                          </Button>
                          <Button 
                            size="small" 
                            startIcon={<Delete />}
                            color="error"
                            onClick={() => deleteMedication(medication.id)}
                          >
                            Delete
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}

                {medications.length === 0 && (
                  <Grid item xs={12}>
                    <Alert severity="info">
                      No medications added yet. Click "Add Medication" to get started with tracking your medications.
                    </Alert>
                  </Grid>
                )}
              </Grid>
            </motion.div>
          )}

          {activeTab === 1 && (
            <motion.div
              key="schedule"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Today's Medication Schedule - {format(new Date(), 'EEEE, MMMM do')}
                </Typography>
                
                <List>
                  {todaysReminders.map((reminder, index) => (
                    <React.Fragment key={reminder.id}>
                      <ListItem>
                        <ListItemIcon>
                          <Avatar 
                            sx={{ 
                              bgcolor: reminder.status === 'taken' ? 'success.main' : 'warning.main',
                              width: 32, 
                              height: 32 
                            }}
                          >
                            {reminder.status === 'taken' ? <CheckCircle /> : <AccessTime />}
                          </Avatar>
                        </ListItemIcon>
                        <ListItemText
                          primary={`${reminder.medicationName} (${reminder.dosage})`}
                          secondary={`Scheduled: ${format(new Date(reminder.scheduledTime), 'HH:mm')}`}
                        />
                        <ListItemSecondaryAction>
                          <Chip
                            label={reminder.status === 'taken' ? 'Taken' : 'Pending'}
                            size="small"
                            color={reminder.status === 'taken' ? 'success' : 'warning'}
                          />
                        </ListItemSecondaryAction>
                      </ListItem>
                      {index < todaysReminders.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>

                {todaysReminders.length === 0 && (
                  <Alert severity="info">
                    No medication reminders scheduled for today.
                  </Alert>
                )}
              </Paper>
            </motion.div>
          )}

          {activeTab === 2 && (
            <motion.div
              key="adherence"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                      Overall Adherence
                    </Typography>
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={adherenceData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          dataKey="value"
                        >
                          {adherenceData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <RechartsTooltip formatter={(value: any) => [`${value}%`, '']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                      7-Day Adherence Trend
                    </Typography>
                    <ResponsiveContainer width="100%" height={250}>
                      <LineChart data={medications.length > 0 ? generateAdherenceData(medications[0]) : []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis domain={[0, 100]} />
                        <RechartsTooltip formatter={(value: any) => [`${value}%`, 'Adherence']} />
                        <Line
                          type="monotone"
                          dataKey="adherence"
                          stroke="#1976d2"
                          strokeWidth={2}
                          dot={{ fill: '#1976d2' }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </Paper>
                </Grid>

                <Grid item xs={12}>
                  <Paper sx={{ p: 3 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Typography variant="h6">
                        Medication Adherence Summary
                      </Typography>
                      <Button startIcon={<FileDownload />} variant="outlined" size="small">
                        Export Report
                      </Button>
                    </Box>
                    <Grid container spacing={2}>
                      {medications.filter(m => m.isActive).map((medication) => {
                        const adherenceRate = Math.random() * 30 + 70; // Mock data
                        const level = getAdherenceLevel(adherenceRate);
                        
                        return (
                          <Grid item xs={12} sm={6} md={4} key={medication.id}>
                            <Card variant="outlined">
                              <CardContent>
                                <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                                  {medication.name}
                                </Typography>
                                <LinearProgress
                                  variant="determinate"
                                  value={adherenceRate}
                                  sx={{
                                    height: 8,
                                    borderRadius: 4,
                                    mb: 1,
                                    '& .MuiLinearProgress-bar': {
                                      bgcolor: ADHERENCE_COLORS[level],
                                    },
                                  }}
                                />
                                <Box display="flex" justifyContent="space-between" alignItems="center">
                                  <Typography variant="body2" color="text.secondary">
                                    {Math.round(adherenceRate)}% adherence
                                  </Typography>
                                  <Chip
                                    label={level}
                                    size="small"
                                    sx={{
                                      bgcolor: ADHERENCE_COLORS[level],
                                      color: 'white',
                                      fontSize: '0.75rem',
                                    }}
                                  />
                                </Box>
                              </CardContent>
                            </Card>
                          </Grid>
                        );
                      })}
                    </Grid>
                  </Paper>
                </Grid>
              </Grid>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add Medication Dialog */}
        <Dialog open={addMedicationOpen} onClose={() => setAddMedicationOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>Add New Medication</DialogTitle>
          <form onSubmit={handleSubmit(onSubmitMedication)}>
            <DialogContent>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Medication Name"
                        error={!!errors.name}
                        helperText={errors.name?.message}
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="dosage"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Dosage"
                        placeholder="e.g., 10mg, 1 tablet"
                        error={!!errors.dosage}
                        helperText={errors.dosage?.message}
                        required
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Frequency</InputLabel>
                    <Controller
                      name="frequency"
                      control={control}
                      render={({ field }) => (
                        <Select {...field} label="Frequency">
                          {Object.entries(FREQUENCY_OPTIONS).map(([key, option]) => (
                            <MenuItem key={key} value={key}>
                              {option.label}
                            </MenuItem>
                          ))}
                        </Select>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <Controller
                    name="startDate"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Start Date"
                        type="date"
                        InputLabelProps={{ shrink: true }}
                        error={!!errors.startDate}
                        helperText={errors.startDate?.message}
                        required
                      />
                    )}
                  />
                </Grid>

                {watchedFrequency === 'custom' && (
                  <Grid item xs={12}>
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        Custom Reminder Times
                      </Typography>
                      {customTimes.map((time, index) => (
                        <Box key={index} display="flex" alignItems="center" gap={1} mb={1}>
                          <TextField
                            type="time"
                            value={time}
                            onChange={(e) => updateCustomTime(index, e.target.value)}
                            size="small"
                            InputLabelProps={{ shrink: true }}
                          />
                          {customTimes.length > 1 && (
                            <IconButton 
                              size="small" 
                              onClick={() => removeCustomTime(index)}
                              color="error"
                            >
                              <Delete />
                            </IconButton>
                          )}
                        </Box>
                      ))}
                      <Button
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={addCustomTime}
                        variant="outlined"
                      >
                        Add Time
                      </Button>
                    </Box>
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
                        rows={3}
                        placeholder="Special instructions, side effects to watch for, etc."
                        error={!!errors.notes}
                        helperText={errors.notes?.message}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setAddMedicationOpen(false)}>Cancel</Button>
              <Button type="submit" variant="contained">Add Medication</Button>
            </DialogActions>
          </form>
        </Dialog>
      </motion.div>
    </Container>
  );
};

export default MedicationsPage;