import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  useTheme,
  useMediaQuery,
  Badge,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Assessment as AssessmentIcon,
  TrackChanges as TrackingIcon,
  Medication as MedicationIcon,
  Business as BusinessIcon,
  Person as ProfileIcon,
  Logout as LogoutIcon,
  Favorite as HeartIcon,
} from '@mui/icons-material';

import { useAppDispatch, useAppSelector } from '@hooks/redux';
import { logout } from '@store/slices/authSlice';
import { setSidebarOpen } from '@store/slices/uiSlice';

const DRAWER_WIDTH = 280;

interface NavigationItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactElement;
  badge?: number;
}

const navigationItems: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: <DashboardIcon />,
  },
  {
    id: 'ascvd-assessment',
    label: 'ASCVD Risk Assessment',
    path: '/ascvd-assessment',
    icon: <HeartIcon />,
  },
  {
    id: 'cvd-assessment',
    label: 'Legacy CVD Assessment',
    path: '/cvd-assessment',
    icon: <AssessmentIcon />,
  },
  {
    id: 'health-tracking',
    label: 'Health Tracking',
    path: '/health-tracking',
    icon: <TrackingIcon />,
  },
  {
    id: 'medications',
    label: 'Medications',
    path: '/medications',
    icon: <MedicationIcon />,
  },
  {
    id: 'business-directory',
    label: 'Wellness Directory',
    path: '/business-directory',
    icon: <BusinessIcon />,
  },
  {
    id: 'profile',
    label: 'Profile',
    path: '/profile',
    icon: <ProfileIcon />,
  },
];

const Sidebar: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'));
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { user } = useAppSelector((state) => state.auth);
  const { sidebarOpen } = useAppSelector((state) => state.ui);
  const { upcomingReminders } = useAppSelector((state) => state.medication);

  const handleNavigation = (path: string) => {
    navigate(path);
    if (isMobile) {
      dispatch(setSidebarOpen(false));
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const handleDrawerClose = () => {
    if (isMobile) {
      dispatch(setSidebarOpen(false));
    }
  };

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box
        sx={{
          p: 3,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <HeartIcon sx={{ mr: 1, color: 'primary.main', fontSize: 28 }} />
          <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
            Health & Wellness
          </Typography>
        </Box>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
          Welcome back,
        </Typography>
        <Typography variant="subtitle1" sx={{ fontWeight: 500, color: 'text.primary' }}>
          {user?.email?.split('@')[0] || 'User'}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {user?.postcode}
        </Typography>
      </Box>

      {/* Navigation */}
      <Box sx={{ flexGrow: 1, py: 1 }}>
        <List>
          {navigationItems.map((item) => {
            const isActive = location.pathname === item.path;
            const badge = item.id === 'medications' ? upcomingReminders.length : undefined;

            return (
              <ListItem key={item.id} disablePadding>
                <ListItemButton
                  onClick={() => handleNavigation(item.path)}
                  selected={isActive}
                  sx={{
                    mx: 1,
                    borderRadius: 2,
                    mb: 0.5,
                    '&.Mui-selected': {
                      bgcolor: 'primary.light',
                      color: 'primary.contrastText',
                      '&:hover': {
                        bgcolor: 'primary.main',
                      },
                    },
                    '&:hover': {
                      bgcolor: 'action.hover',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: isActive ? 'inherit' : 'text.secondary',
                      minWidth: 40,
                    }}
                  >
                    {badge && badge > 0 ? (
                      <Badge badgeContent={badge} color="error" max={9}>
                        {item.icon}
                      </Badge>
                    ) : (
                      item.icon
                    )}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    sx={{
                      '& .MuiListItemText-primary': {
                        fontSize: '0.875rem',
                        fontWeight: isActive ? 600 : 500,
                      },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Bottom section */}
      <Box sx={{ p: 1, borderTop: 1, borderColor: 'divider' }}>
        <ListItem disablePadding>
          <ListItemButton
            onClick={handleLogout}
            sx={{
              mx: 1,
              borderRadius: 2,
              color: 'error.main',
              '&:hover': {
                bgcolor: 'error.light',
                color: 'error.contrastText',
              },
            }}
          >
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText
              primary="Logout"
              sx={{
                '& .MuiListItemText-primary': {
                  fontSize: '0.875rem',
                  fontWeight: 500,
                },
              }}
            />
          </ListItemButton>
        </ListItem>
      </Box>
    </Box>
  );

  return (
    <Box
      component="nav"
      sx={{ width: { lg: DRAWER_WIDTH }, flexShrink: { lg: 0 } }}
    >
      <Drawer
        variant={isMobile ? 'temporary' : 'persistent'}
        open={sidebarOpen}
        onClose={handleDrawerClose}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile
        }}
        sx={{
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: DRAWER_WIDTH,
            borderRight: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
};

export default Sidebar;