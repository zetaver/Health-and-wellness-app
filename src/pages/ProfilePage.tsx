import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Avatar,
  IconButton,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Chip,
  LinearProgress,
  Paper,
  Tooltip,
} from '@mui/material';
import {
  Person,
  Edit,
  PhotoCamera,
  Security,
  Download,
  DeleteForever,
  Notifications,
  Lock,
  DataUsage,
  HealthAndSafety,
  AccountCircle,
  Email,
  Phone,
  LocationOn,
  Cake,
  Height,
  MonitorWeight,
  CheckCircle,
  Warning,
  Info,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { format } from 'date-fns';

// Mock user data (would come from Redux store in real app)
const mockUserData = {
  id: '1',
  firstName: 'Sarah',
  lastName: 'Johnson',
  email: 'sarah.johnson@email.com',
  phone: '+44 7700 900123',
  dateOfBirth: '1985-06-15',
  postcode: 'SW1A 1AA',
  gender: 'female' as const,
  height: 165,
  weight: 68,
  profileImage: null,
  joinDate: '2024-01-15',
  lastLogin: new Date(),
  dataExports: [
    { date: '2024-02-01', status: 'completed', size: '2.4 MB' },
    { date: '2024-01-15', status: 'completed', size: '1.8 MB' },
  ],
  settings: {
    emailNotifications: true,
    pushNotifications: true,
    medicationReminders: true,
    healthInsights: true,
    marketingEmails: false,
    dataSharing: false,
    publicProfile: false,
  },
  healthGoals: [
    'Improve cardiovascular health',
    'Maintain healthy weight',
    'Better medication adherence',
  ],
  privacySettings: {
    shareDataWithProviders: false,
    allowResearchParticipation: true,
    anonymousAnalytics: true,
  },
};

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => (
  <div role="tabpanel" hidden={value !== index}>
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

// Form validation schemas
const profileSchema = yup.object({
  firstName: yup.string().required('First name is required').min(2, 'At least 2 characters'),
  lastName: yup.string().required('Last name is required').min(2, 'At least 2 characters'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phone: yup.string().required('Phone number is required'),
  postcode: yup.string().required('Postcode is required'),
  height: yup.number().required('Height is required').min(100, 'Invalid height').max(250, 'Invalid height'),
  weight: yup.number().required('Weight is required').min(30, 'Invalid weight').max(300, 'Invalid weight'),
});

const passwordSchema = yup.object({
  currentPassword: yup.string().required('Current password is required'),
  newPassword: yup.string().min(8, 'Password must be at least 8 characters').required('New password is required'),
  confirmPassword: yup.string().oneOf([yup.ref('newPassword')], 'Passwords must match').required('Confirm password is required'),
});

const ProfilePage: React.FC = () => {
  const [currentTab, setCurrentTab] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [exportingData, setExportingData] = useState(false);
  const [userData, setUserData] = useState(mockUserData);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const profileForm = useForm({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      phone: userData.phone,
      postcode: userData.postcode,
      height: userData.height,
      weight: userData.weight,
    },
  });

  const passwordForm = useForm({
    resolver: yupResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleProfileUpdate = (data: any) => {
    setUserData(prev => ({ ...prev, ...data }));
    setIsEditing(false);
    setSuccessMessage('Profile updated successfully');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleSettingChange = (setting: string, value: boolean) => {
    setUserData(prev => ({
      ...prev,
      settings: { ...prev.settings, [setting]: value },
    }));
    setSuccessMessage('Settings updated successfully');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handlePrivacyChange = (setting: string, value: boolean) => {
    setUserData(prev => ({
      ...prev,
      privacySettings: { ...prev.privacySettings, [setting]: value },
    }));
    setSuccessMessage('Privacy settings updated');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleDataExport = async () => {
    setExportingData(true);
    // Simulate API call
    setTimeout(() => {
      setExportingData(false);
      setSuccessMessage('Data export initiated. You will receive an email when ready.');
      setTimeout(() => setSuccessMessage(null), 3000);
    }, 2000);
  };

  const handlePasswordChange = (data: any) => {
    passwordForm.reset();
    setShowPasswordDialog(false);
    setSuccessMessage('Password updated successfully');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleAccountDeletion = () => {
    // In real app, this would call API to delete account
    setShowDeleteDialog(false);
    setSuccessMessage('Account deletion initiated. You will be logged out shortly.');
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
            Profile Settings
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your account information, privacy settings, and preferences
          </Typography>
        </Box>

        {/* Success Alert */}
        {successMessage && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccessMessage(null)}>
            {successMessage}
          </Alert>
        )}

        {/* Profile Header Card */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={3}>
              <Box position="relative">
                <Avatar
                  sx={{ width: 80, height: 80, bgcolor: 'primary.main' }}
                  src={userData.profileImage || undefined}
                >
                  <Person fontSize="large" />
                </Avatar>
                <IconButton
                  size="small"
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    right: 0,
                    bgcolor: 'background.paper',
                    border: '2px solid',
                    borderColor: 'background.paper',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <PhotoCamera fontSize="small" />
                </IconButton>
              </Box>
              <Box flex={1}>
                <Typography variant="h5" sx={{ fontWeight: 600 }}>
                  {userData.firstName} {userData.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {userData.email}
                </Typography>
                <Box display="flex" gap={2}>
                  <Chip
                    icon={<CheckCircle />}
                    label="Verified Account"
                    color="success"
                    size="small"
                  />
                  <Chip
                    icon={<Info />}
                    label={`Member since ${format(new Date(userData.joinDate), 'MMM yyyy')}`}
                    size="small"
                  />
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={currentTab} onChange={handleTabChange}>
            <Tab icon={<Person />} label="Profile" />
            <Tab icon={<Security />} label="Security" />
            <Tab icon={<Notifications />} label="Notifications" />
            <Tab icon={<Lock />} label="Privacy" />
            <Tab icon={<DataUsage />} label="Data & Export" />
          </Tabs>
        </Box>

        {/* Profile Tab */}
        <TabPanel value={currentTab} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h6">Personal Information</Typography>
                    <Button
                      startIcon={<Edit />}
                      onClick={() => setIsEditing(!isEditing)}
                      variant={isEditing ? "outlined" : "contained"}
                    >
                      {isEditing ? 'Cancel' : 'Edit'}
                    </Button>
                  </Box>

                  <form onSubmit={profileForm.handleSubmit(handleProfileUpdate)}>
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="First Name"
                          {...profileForm.register('firstName')}
                          error={!!profileForm.formState.errors.firstName}
                          helperText={profileForm.formState.errors.firstName?.message}
                          disabled={!isEditing}
                          InputProps={{ startAdornment: <AccountCircle sx={{ mr: 1, color: 'action.active' }} /> }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Last Name"
                          {...profileForm.register('lastName')}
                          error={!!profileForm.formState.errors.lastName}
                          helperText={profileForm.formState.errors.lastName?.message}
                          disabled={!isEditing}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Email"
                          type="email"
                          {...profileForm.register('email')}
                          error={!!profileForm.formState.errors.email}
                          helperText={profileForm.formState.errors.email?.message}
                          disabled={!isEditing}
                          InputProps={{ startAdornment: <Email sx={{ mr: 1, color: 'action.active' }} /> }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Phone"
                          {...profileForm.register('phone')}
                          error={!!profileForm.formState.errors.phone}
                          helperText={profileForm.formState.errors.phone?.message}
                          disabled={!isEditing}
                          InputProps={{ startAdornment: <Phone sx={{ mr: 1, color: 'action.active' }} /> }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Date of Birth"
                          type="date"
                          value={userData.dateOfBirth}
                          disabled
                          InputLabelProps={{ shrink: true }}
                          InputProps={{ startAdornment: <Cake sx={{ mr: 1, color: 'action.active' }} /> }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Postcode"
                          {...profileForm.register('postcode')}
                          error={!!profileForm.formState.errors.postcode}
                          helperText={profileForm.formState.errors.postcode?.message}
                          disabled={!isEditing}
                          InputProps={{ startAdornment: <LocationOn sx={{ mr: 1, color: 'action.active' }} /> }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Height (cm)"
                          type="number"
                          {...profileForm.register('height')}
                          error={!!profileForm.formState.errors.height}
                          helperText={profileForm.formState.errors.height?.message}
                          disabled={!isEditing}
                          InputProps={{ startAdornment: <Height sx={{ mr: 1, color: 'action.active' }} /> }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          fullWidth
                          label="Weight (kg)"
                          type="number"
                          {...profileForm.register('weight')}
                          error={!!profileForm.formState.errors.weight}
                          helperText={profileForm.formState.errors.weight?.message}
                          disabled={!isEditing}
                          InputProps={{ startAdornment: <MonitorWeight sx={{ mr: 1, color: 'action.active' }} /> }}
                        />
                      </Grid>
                    </Grid>

                    {isEditing && (
                      <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                        <Button type="submit" variant="contained">
                          Save Changes
                        </Button>
                        <Button variant="outlined" onClick={() => setIsEditing(false)}>
                          Cancel
                        </Button>
                      </Box>
                    )}
                  </form>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Health Goals
                  </Typography>
                  {userData.healthGoals.map((goal, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <HealthAndSafety sx={{ color: 'success.main', mr: 1, fontSize: 20 }} />
                      <Typography variant="body2">{goal}</Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Security Tab */}
        <TabPanel value={currentTab} index={1}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3 }}>
                Security Settings
              </Typography>

              <List>
                <ListItem>
                  <ListItemIcon>
                    <Security />
                  </ListItemIcon>
                  <ListItemText
                    primary="Password"
                    secondary="Last changed 30 days ago"
                  />
                  <ListItemSecondaryAction>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => setShowPasswordDialog(true)}
                    >
                      Change
                    </Button>
                  </ListItemSecondaryAction>
                </ListItem>

                <Divider />

                <ListItem>
                  <ListItemIcon>
                    <CheckCircle color="success" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Two-Factor Authentication"
                    secondary="Enabled via SMS"
                  />
                  <ListItemSecondaryAction>
                    <Button variant="outlined" size="small">
                      Manage
                    </Button>
                  </ListItemSecondaryAction>
                </ListItem>

                <Divider />

                <ListItem>
                  <ListItemIcon>
                    <Info />
                  </ListItemIcon>
                  <ListItemText
                    primary="Login Activity"
                    secondary={`Last login: ${format(userData.lastLogin, 'PPpp')}`}
                  />
                  <ListItemSecondaryAction>
                    <Button variant="outlined" size="small">
                      View All
                    </Button>
                  </ListItemSecondaryAction>
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Notifications Tab */}
        <TabPanel value={currentTab} index={2}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3 }}>
                Notification Preferences
              </Typography>

              <List>
                {[
                  { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive important updates via email' },
                  { key: 'pushNotifications', label: 'Push Notifications', desc: 'Get notifications on your device' },
                  { key: 'medicationReminders', label: 'Medication Reminders', desc: 'Reminders for your medications' },
                  { key: 'healthInsights', label: 'Health Insights', desc: 'Personalized health tips and insights' },
                  { key: 'marketingEmails', label: 'Marketing Emails', desc: 'Promotional emails and newsletters' },
                ].map((setting, index) => (
                  <React.Fragment key={setting.key}>
                    <ListItem>
                      <ListItemText
                        primary={setting.label}
                        secondary={setting.desc}
                      />
                      <ListItemSecondaryAction>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={userData.settings[setting.key as keyof typeof userData.settings]}
                              onChange={(e) => handleSettingChange(setting.key, e.target.checked)}
                            />
                          }
                          label=""
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < 4 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Privacy Tab */}
        <TabPanel value={currentTab} index={3}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3 }}>
                Privacy & Data Sharing
              </Typography>

              <List>
                {[
                  { key: 'shareDataWithProviders', label: 'Share with Healthcare Providers', desc: 'Allow sharing health data with your doctors' },
                  { key: 'allowResearchParticipation', label: 'Research Participation', desc: 'Contribute anonymized data to health research' },
                  { key: 'anonymousAnalytics', label: 'Anonymous Analytics', desc: 'Help improve the app with usage data' },
                ].map((setting, index) => (
                  <React.Fragment key={setting.key}>
                    <ListItem>
                      <ListItemText
                        primary={setting.label}
                        secondary={setting.desc}
                      />
                      <ListItemSecondaryAction>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={userData.privacySettings[setting.key as keyof typeof userData.privacySettings]}
                              onChange={(e) => handlePrivacyChange(setting.key, e.target.checked)}
                            />
                          }
                          label=""
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                    {index < 2 && <Divider />}
                  </React.Fragment>
                ))}
              </List>

              <Alert severity="info" sx={{ mt: 3 }}>
                <Typography variant="body2">
                  We are committed to protecting your privacy. Your health data is encrypted and never shared without your explicit consent.
                  Read our <strong>Privacy Policy</strong> for more details.
                </Typography>
              </Alert>
            </CardContent>
          </Card>
        </TabPanel>

        {/* Data & Export Tab */}
        <TabPanel value={currentTab} index={4}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 3 }}>
                    Data Export & Management
                  </Typography>

                  <Paper sx={{ p: 2, mb: 3, bgcolor: 'action.hover' }}>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          Export Your Data
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Download all your health data in a portable format
                        </Typography>
                      </Box>
                      <Button
                        variant="contained"
                        startIcon={<Download />}
                        onClick={handleDataExport}
                        disabled={exportingData}
                      >
                        {exportingData ? 'Exporting...' : 'Export Data'}
                      </Button>
                    </Box>
                    {exportingData && <LinearProgress sx={{ mt: 2 }} />}
                  </Paper>

                  <Typography variant="subtitle1" sx={{ mb: 2 }}>
                    Export History
                  </Typography>
                  {userData.dataExports.map((export_, index) => (
                    <Paper key={index} sx={{ p: 2, mb: 1 }}>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                          <Typography variant="body1">
                            {format(new Date(export_.date), 'PPP')}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Size: {export_.size} • Status: {export_.status}
                          </Typography>
                        </Box>
                        <Chip
                          label={export_.status}
                          color="success"
                          size="small"
                        />
                      </Box>
                    </Paper>
                  ))}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2, color: 'error.main' }}>
                    Danger Zone
                  </Typography>
                  
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    <Typography variant="body2">
                      These actions cannot be undone. Please proceed with caution.
                    </Typography>
                  </Alert>

                  <Button
                    variant="outlined"
                    color="error"
                    fullWidth
                    startIcon={<DeleteForever />}
                    onClick={() => setShowDeleteDialog(true)}
                  >
                    Delete Account
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Password Change Dialog */}
        <Dialog open={showPasswordDialog} onClose={() => setShowPasswordDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Change Password</DialogTitle>
          <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)}>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Current Password"
                    type="password"
                    {...passwordForm.register('currentPassword')}
                    error={!!passwordForm.formState.errors.currentPassword}
                    helperText={passwordForm.formState.errors.currentPassword?.message}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="New Password"
                    type="password"
                    {...passwordForm.register('newPassword')}
                    error={!!passwordForm.formState.errors.newPassword}
                    helperText={passwordForm.formState.errors.newPassword?.message}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Confirm New Password"
                    type="password"
                    {...passwordForm.register('confirmPassword')}
                    error={!!passwordForm.formState.errors.confirmPassword}
                    helperText={passwordForm.formState.errors.confirmPassword?.message}
                  />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setShowPasswordDialog(false)}>Cancel</Button>
              <Button type="submit" variant="contained">Change Password</Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* Account Deletion Dialog */}
        <Dialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Delete Account</DialogTitle>
          <DialogContent>
            <Alert severity="error" sx={{ mb: 2 }}>
              <Typography variant="body1" sx={{ fontWeight: 600, mb: 1 }}>
                This action cannot be undone!
              </Typography>
              <Typography variant="body2">
                Deleting your account will permanently remove:
              </Typography>
              <ul>
                <li>All your health data and tracking history</li>
                <li>Medication schedules and adherence records</li>
                <li>CVD risk assessments</li>
                <li>Account information and preferences</li>
              </ul>
            </Alert>
            <TextField
              fullWidth
              label="Type 'DELETE' to confirm"
              variant="outlined"
              sx={{ mt: 2 }}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button 
              variant="contained" 
              color="error"
              onClick={handleAccountDeletion}
              startIcon={<DeleteForever />}
            >
              Delete Account
            </Button>
          </DialogActions>
        </Dialog>
      </motion.div>
    </Container>
  );
};

export default ProfilePage;