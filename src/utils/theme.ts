import { createTheme } from '@mui/material/styles';

// Color palette based on CLAUDE.md requirements
export const colors = {
  // Primary colors
  primary: '#2E86AB',
  primaryLight: '#A8DADC',
  primaryDark: '#1D5F7E',
  
  // Secondary colors
  secondary: '#F1FAEE',
  accent: '#E63946',
  
  // Status colors
  success: '#06D6A0',
  warning: '#FFD166',
  error: '#E63946',
  
  // Risk level colors
  riskLow: '#06D6A0',
  riskModerate: '#FFD166',
  riskHigh: '#E63946',
  
  // Background colors
  background: '#F8F9FA',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F3F4',
  
  // Text colors
  text: '#212529',
  textSecondary: '#6C757D',
  textLight: '#ADB5BD',
  textInverse: '#FFFFFF',
  
  // Border colors
  border: '#DEE2E6',
  borderLight: '#E9ECEF',
  
  // Chart colors
  chart: {
    primary: '#2E86AB',
    secondary: '#A8DADC',
    tertiary: '#457B9D',
    quaternary: '#1D3557',
    steps: '#06D6A0',
    sleep: '#7209B7',
    weight: '#F77F00',
    bloodPressure: '#D62828',
    heartRate: '#E63946',
    hydration: '#2E86AB',
  }
};

// Material-UI theme configuration
export const theme = createTheme({
  palette: {
    primary: {
      main: colors.primary,
      light: colors.primaryLight,
      dark: colors.primaryDark,
      contrastText: colors.textInverse,
    },
    secondary: {
      main: colors.secondary,
      contrastText: colors.text,
    },
    error: {
      main: colors.error,
    },
    warning: {
      main: colors.warning,
    },
    success: {
      main: colors.success,
    },
    background: {
      default: colors.background,
      paper: colors.surface,
    },
    text: {
      primary: colors.text,
      secondary: colors.textSecondary,
    },
    divider: colors.border,
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      lineHeight: 1.2,
      color: colors.text,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      lineHeight: 1.3,
      color: colors.text,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: colors.text,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.4,
      color: colors.text,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 600,
      lineHeight: 1.5,
      color: colors.text,
    },
    h6: {
      fontSize: '1.125rem',
      fontWeight: 600,
      lineHeight: 1.5,
      color: colors.text,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
      color: colors.text,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
      color: colors.textSecondary,
    },
    button: {
      fontSize: '0.875rem',
      fontWeight: 600,
      textTransform: 'none' as const,
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0px 2px 4px rgba(0,0,0,0.05)',
    '0px 4px 8px rgba(0,0,0,0.1)',
    '0px 8px 16px rgba(0,0,0,0.15)',
    '0px 12px 24px rgba(0,0,0,0.2)',
    // ... additional shadows
    '0px 16px 32px rgba(0,0,0,0.25)',
    '0px 20px 40px rgba(0,0,0,0.3)',
    '0px 24px 48px rgba(0,0,0,0.35)',
    '0px 28px 56px rgba(0,0,0,0.4)',
    '0px 32px 64px rgba(0,0,0,0.45)',
    '0px 36px 72px rgba(0,0,0,0.5)',
    '0px 40px 80px rgba(0,0,0,0.55)',
    '0px 44px 88px rgba(0,0,0,0.6)',
    '0px 48px 96px rgba(0,0,0,0.65)',
    '0px 52px 104px rgba(0,0,0,0.7)',
    '0px 56px 112px rgba(0,0,0,0.75)',
    '0px 60px 120px rgba(0,0,0,0.8)',
    '0px 64px 128px rgba(0,0,0,0.85)',
    '0px 68px 136px rgba(0,0,0,0.9)',
    '0px 72px 144px rgba(0,0,0,0.95)',
    '0px 76px 152px rgba(0,0,0,1)',
    '0px 80px 160px rgba(0,0,0,1)',
    '0px 84px 168px rgba(0,0,0,1)',
    '0px 88px 176px rgba(0,0,0,1)',
    '0px 92px 184px rgba(0,0,0,1)',
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '12px 24px',
          fontSize: '1rem',
          fontWeight: 600,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0px 4px 8px rgba(0,0,0,0.1)',
          },
        },
        containedPrimary: {
          backgroundColor: colors.primary,
          '&:hover': {
            backgroundColor: colors.primaryDark,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${colors.borderLight}`,
          boxShadow: '0px 2px 4px rgba(0,0,0,0.05)',
          '&:hover': {
            boxShadow: '0px 4px 8px rgba(0,0,0,0.1)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surface,
          color: colors.text,
          boxShadow: '0px 1px 4px rgba(0,0,0,0.1)',
          borderBottom: `1px solid ${colors.borderLight}`,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: `1px solid ${colors.borderLight}`,
          backgroundColor: colors.surface,
        },
      },
    },
  },
});

// Risk level color utilities
export const getRiskColor = (riskScore: number): string => {
  if (riskScore < 10) return colors.riskLow;
  if (riskScore < 20) return colors.riskModerate;
  return colors.riskHigh;
};

export const getRiskLabel = (riskScore: number): string => {
  if (riskScore < 10) return 'Low Risk';
  if (riskScore < 20) return 'Moderate Risk';
  return 'High Risk';
};

// Chart color utilities
export const getMetricColor = (metricType: string): string => {
  switch (metricType) {
    case 'steps':
      return colors.chart.steps;
    case 'sleep':
      return colors.chart.sleep;
    case 'weight':
      return colors.chart.weight;
    case 'blood_pressure':
      return colors.chart.bloodPressure;
    case 'heart_rate':
      return colors.chart.heartRate;
    case 'hydration':
      return colors.chart.hydration;
    default:
      return colors.primary;
  }
};

export default theme;