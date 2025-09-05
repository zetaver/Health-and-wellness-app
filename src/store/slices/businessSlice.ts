import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { BusinessState, Business, BusinessCategory } from '@types/index';

const initialState: BusinessState = {
  businesses: [],
  filteredBusinesses: [],
  favoriteBusinesses: [],
  categories: [],
  searchQuery: '',
  selectedCategory: null,
  sortBy: 'distance',
  loading: false,
  error: null,
};

export const businessSlice = createSlice({
  name: 'business',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    
    // Businesses
    setBusinesses: (state, action: PayloadAction<Business[]>) => {
      state.businesses = action.payload;
      state.filteredBusinesses = filterAndSortBusinesses(
        action.payload,
        state.searchQuery,
        state.selectedCategory,
        state.sortBy
      );
    },
    addBusiness: (state, action: PayloadAction<Business>) => {
      state.businesses.push(action.payload);
      state.filteredBusinesses = filterAndSortBusinesses(
        state.businesses,
        state.searchQuery,
        state.selectedCategory,
        state.sortBy
      );
    },
    updateBusiness: (state, action: PayloadAction<Business>) => {
      const index = state.businesses.findIndex(b => b.id === action.payload.id);
      if (index !== -1) {
        state.businesses[index] = action.payload;
        state.filteredBusinesses = filterAndSortBusinesses(
          state.businesses,
          state.searchQuery,
          state.selectedCategory,
          state.sortBy
        );
      }
    },
    
    // Search and filtering
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.filteredBusinesses = filterAndSortBusinesses(
        state.businesses,
        action.payload,
        state.selectedCategory,
        state.sortBy
      );
    },
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
      state.filteredBusinesses = filterAndSortBusinesses(
        state.businesses,
        state.searchQuery,
        action.payload,
        state.sortBy
      );
    },
    setSortBy: (state, action: PayloadAction<'distance' | 'rating' | 'name'>) => {
      state.sortBy = action.payload;
      state.filteredBusinesses = filterAndSortBusinesses(
        state.businesses,
        state.searchQuery,
        state.selectedCategory,
        action.payload
      );
    },
    clearFilters: (state) => {
      state.searchQuery = '';
      state.selectedCategory = null;
      state.sortBy = 'distance';
      state.filteredBusinesses = sortBusinesses([...state.businesses], 'distance');
    },
    
    // Favorites
    addToFavorites: (state, action: PayloadAction<Business>) => {
      const exists = state.favoriteBusinesses.find(b => b.id === action.payload.id);
      if (!exists) {
        state.favoriteBusinesses.push(action.payload);
      }
    },
    removeFromFavorites: (state, action: PayloadAction<string>) => {
      state.favoriteBusinesses = state.favoriteBusinesses.filter(
        b => b.id !== action.payload
      );
    },
    setFavoriteBusinesses: (state, action: PayloadAction<Business[]>) => {
      state.favoriteBusinesses = action.payload;
    },
    
    // Categories
    setCategories: (state, action: PayloadAction<BusinessCategory[]>) => {
      state.categories = action.payload;
    },
    
    // Analytics
    incrementContactClicks: (state, action: PayloadAction<string>) => {
      const business = state.businesses.find(b => b.id === action.payload);
      if (business) {
        business.contactClicks += 1;
      }
      const filteredBusiness = state.filteredBusinesses.find(b => b.id === action.payload);
      if (filteredBusiness) {
        filteredBusiness.contactClicks += 1;
      }
      const favoriteBusiness = state.favoriteBusinesses.find(b => b.id === action.payload);
      if (favoriteBusiness) {
        favoriteBusiness.contactClicks += 1;
      }
    },
  },
});

// Helper functions
function filterAndSortBusinesses(
  businesses: Business[],
  searchQuery: string,
  category: string | null,
  sortBy: 'distance' | 'rating' | 'name'
): Business[] {
  let filtered = [...businesses];
  
  // Apply search filter
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter(business =>
      business.name.toLowerCase().includes(query) ||
      business.description.toLowerCase().includes(query) ||
      business.category.toLowerCase().includes(query) ||
      business.address.toLowerCase().includes(query)
    );
  }
  
  // Apply category filter
  if (category) {
    filtered = filtered.filter(business => business.category === category);
  }
  
  // Apply sorting
  return sortBusinesses(filtered, sortBy);
}

function sortBusinesses(
  businesses: Business[],
  sortBy: 'distance' | 'rating' | 'name'
): Business[] {
  return businesses.sort((a, b) => {
    switch (sortBy) {
      case 'distance':
        return (a.distance || 0) - (b.distance || 0);
      case 'rating':
        return b.rating - a.rating;
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });
}

export const {
  setLoading,
  setError,
  clearError,
  setBusinesses,
  addBusiness,
  updateBusiness,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  clearFilters,
  addToFavorites,
  removeFromFavorites,
  setFavoriteBusinesses,
  setCategories,
  incrementContactClicks,
} = businessSlice.actions;

export default businessSlice.reducer;