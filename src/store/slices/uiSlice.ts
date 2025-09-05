import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UIState, Notification } from '@types/index';

const initialState: UIState = {
  sidebarOpen: false,
  theme: 'light',
  notifications: [],
  loading: {
    global: false,
    auth: false,
    health: false,
    medication: false,
    business: false,
  },
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Sidebar
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => {
      state.sidebarOpen = action.payload;
    },
    
    // Theme
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('health_app_theme', state.theme);
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
      localStorage.setItem('health_app_theme', action.payload);
    },
    
    // Loading states
    setGlobalLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.global = action.payload;
    },
    setAuthLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.auth = action.payload;
    },
    setHealthLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.health = action.payload;
    },
    setMedicationLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.medication = action.payload;
    },
    setBusinessLoading: (state, action: PayloadAction<boolean>) => {
      state.loading.business = action.payload;
    },
    setLoading: (state, action: PayloadAction<{ key: keyof UIState['loading']; value: boolean }>) => {
      state.loading[action.payload.key] = action.payload.value;
    },
    
    // Notifications
    addNotification: (state, action: PayloadAction<Omit<Notification, 'id' | 'timestamp' | 'read'>>) => {
      const notification: Notification = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        read: false,
        ...action.payload,
      };
      state.notifications.unshift(notification);
      
      // Keep only last 50 notifications
      if (state.notifications.length > 50) {
        state.notifications = state.notifications.slice(0, 50);
      }
    },
    markNotificationRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification) {
        notification.read = true;
      }
    },
    markAllNotificationsRead: (state) => {
      state.notifications.forEach(notification => {
        notification.read = true;
      });
    },
    removeNotification: (state, action: PayloadAction<string>) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
    setNotifications: (state, action: PayloadAction<Notification[]>) => {
      state.notifications = action.payload;
    },
    
    // Utility actions
    resetUI: (state) => {
      state.sidebarOpen = false;
      state.loading = {
        global: false,
        auth: false,
        health: false,
        medication: false,
        business: false,
      };
    },
    initializeUI: (state) => {
      // Load theme from localStorage
      const storedTheme = localStorage.getItem('health_app_theme') as 'light' | 'dark' | null;
      if (storedTheme) {
        state.theme = storedTheme;
      }
      
      // Set default sidebar state based on screen size
      if (window.innerWidth >= 1024) {
        state.sidebarOpen = true;
      }
    },
  },
});

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleTheme,
  setTheme,
  setGlobalLoading,
  setAuthLoading,
  setHealthLoading,
  setMedicationLoading,
  setBusinessLoading,
  setLoading,
  addNotification,
  markNotificationRead,
  markAllNotificationsRead,
  removeNotification,
  clearNotifications,
  setNotifications,
  resetUI,
  initializeUI,
} = uiSlice.actions;

export default uiSlice.reducer;