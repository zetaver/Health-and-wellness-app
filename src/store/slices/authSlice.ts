import { createSlice, PayloadAction, createAsyncThunk } from '@reduxjs/toolkit';
import { User, AuthState, LoginForm, RegisterForm } from '@types/index';

const initialState: AuthState = {
  isAuthenticated: false,
  hasCompletedOnboarding: false,
  user: null,
  token: null,
  loading: false,
  error: null,
};

// Async thunks for authentication
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials: LoginForm, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful login
      const mockUser: User = {
        id: '1',
        email: credentials.email,
        postcode: 'SW1A 1AA',
        age: 30,
        gender: 'male',
        height: 175,
        weight: 70,
        createdAt: new Date().toISOString(),
        healthGoals: ['weight_management', 'heart_health'],
      };

      const token = 'mock-jwt-token';
      
      // Store in localStorage
      localStorage.setItem('health_app_user', JSON.stringify(mockUser));
      localStorage.setItem('health_app_token', token);
      
      return { user: mockUser, token };
    } catch (error) {
      return rejectWithValue('Invalid email or password');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData: RegisterForm, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful registration
      const mockUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        email: userData.email,
        postcode: userData.postcode.toUpperCase(),
        age: 0,
        gender: 'male',
        height: 0,
        weight: 0,
        createdAt: new Date().toISOString(),
        healthGoals: [],
      };

      const token = 'mock-jwt-token';
      
      // Store in localStorage
      localStorage.setItem('health_app_user', JSON.stringify(mockUser));
      localStorage.setItem('health_app_token', token);
      
      return { user: mockUser, token };
    } catch (error) {
      return rejectWithValue('Registration failed');
    }
  }
);

export const loadStoredAuth = createAsyncThunk(
  'auth/loadStored',
  async (_, { rejectWithValue }) => {
    try {
      const storedUser = localStorage.getItem('health_app_user');
      const storedToken = localStorage.getItem('health_app_token');
      
      if (storedUser && storedToken) {
        return {
          user: JSON.parse(storedUser) as User,
          token: storedToken,
        };
      }
      
      return rejectWithValue('No stored authentication found');
    } catch (error) {
      return rejectWithValue('Failed to load stored authentication');
    }
  }
);

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.isAuthenticated = false;
      state.hasCompletedOnboarding = false;
      state.user = null;
      state.token = null;
      state.loading = false;
      state.error = null;
      
      // Clear localStorage
      localStorage.removeItem('health_app_user');
      localStorage.removeItem('health_app_token');
    },
    clearError: (state) => {
      state.error = null;
    },
    updateProfile: (state, action: PayloadAction<Partial<User>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
        localStorage.setItem('health_app_user', JSON.stringify(state.user));
      }
    },
    completeOnboarding: (state) => {
      state.hasCompletedOnboarding = true;
      if (state.user && state.user.healthGoals.length > 0) {
        localStorage.setItem('health_app_user', JSON.stringify(state.user));
      }
    },
    setOnboardingStatus: (state, action: PayloadAction<boolean>) => {
      state.hasCompletedOnboarding = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.hasCompletedOnboarding = action.payload.user.healthGoals.length > 0;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Register
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.hasCompletedOnboarding = false; // New users need onboarding
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Load stored auth
    builder
      .addCase(loadStoredAuth.fulfilled, (state, action) => {
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.hasCompletedOnboarding = action.payload.user.healthGoals.length > 0;
      })
      .addCase(loadStoredAuth.rejected, (state) => {
        // Silently fail - user just needs to log in
      });
  },
});

export const { 
  logout, 
  clearError, 
  updateProfile, 
  completeOnboarding,
  setOnboardingStatus 
} = authSlice.actions;

export default authSlice.reducer;