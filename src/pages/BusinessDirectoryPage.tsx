import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
  CardMedia,
  CardActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  InputAdornment,
  Rating,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Alert,
  Badge,
  Tooltip,
} from '@mui/material';
import {
  Search,
  LocationOn,
  Phone,
  Email,
  Language,
  Directions,
  Favorite,
  FavoriteBorder,
  FilterList,
  Sort,
  Business,
  FitnessCenter,
  Restaurant,
  Spa,
  LocalPharmacy,
  MedicalServices,
  Psychology,
  SelfImprovement,
  ExpandMore,
  Star,
  Schedule,
  Verified,
  Call,
  Mail,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

import { Business as BusinessType, BusinessCategory } from '@types/index';

interface FilterState {
  category: string;
  location: string;
  rating: number;
  distance: number;
  priceRange: string;
  amenities: string[];
}

const CATEGORIES: BusinessCategory[] = [
  { id: 'all', name: 'All', icon: 'Business', description: 'All wellness services', businessCount: 150 },
  { id: 'gyms', name: 'Gyms & Fitness', icon: 'FitnessCenter', description: 'Fitness centers, gyms, and personal trainers', businessCount: 45 },
  { id: 'nutrition', name: 'Nutritionists', icon: 'Restaurant', description: 'Dietitians, nutritionists, and meal planning', businessCount: 28 },
  { id: 'yoga', name: 'Yoga & Wellness', icon: 'SelfImprovement', description: 'Yoga studios, meditation centers, wellness spas', businessCount: 32 },
  { id: 'pharmacy', name: 'Pharmacies', icon: 'LocalPharmacy', description: 'Pharmacies and medical supplies', businessCount: 18 },
  { id: 'medical', name: 'Healthcare', icon: 'MedicalServices', description: 'Clinics, specialists, and medical services', businessCount: 35 },
  { id: 'mental_health', name: 'Mental Health', icon: 'Psychology', description: 'Therapists, counselors, and mental health services', businessCount: 22 },
];

const SAMPLE_BUSINESSES: BusinessType[] = [
  {
    id: '1',
    name: 'PureGym London Bridge',
    category: 'gyms',
    description: 'Modern fitness center with state-of-the-art equipment, group classes, and personal training services.',
    address: '123 London Bridge St',
    postcode: 'SE1 2AB',
    phone: '+44 20 1234 5678',
    email: 'info@puregym-londonbridge.co.uk',
    website: 'https://puregym.com/london-bridge',
    operatingHours: {
      monday: { open: '06:00', close: '22:00', closed: false },
      tuesday: { open: '06:00', close: '22:00', closed: false },
      wednesday: { open: '06:00', close: '22:00', closed: false },
      thursday: { open: '06:00', close: '22:00', closed: false },
      friday: { open: '06:00', close: '22:00', closed: false },
      saturday: { open: '08:00', close: '20:00', closed: false },
      sunday: { open: '08:00', close: '20:00', closed: false },
    },
    rating: 4.5,
    reviewCount: 124,
    distance: 0.8,
    contactClicks: 45,
    verified: true,
    amenities: ['Free WiFi', 'Parking', '24/7 Access', 'Personal Training', 'Group Classes'],
  },
  {
    id: '2',
    name: 'Wellness Nutrition Clinic',
    category: 'nutrition',
    description: 'Expert nutritionists providing personalized meal plans, weight management, and dietary consultations.',
    address: '456 Camden High St',
    postcode: 'NW1 3CD',
    phone: '+44 20 2345 6789',
    email: 'hello@wellnessnutrition.co.uk',
    website: 'https://wellnessnutrition.co.uk',
    operatingHours: {
      monday: { open: '09:00', close: '17:00', closed: false },
      tuesday: { open: '09:00', close: '17:00', closed: false },
      wednesday: { open: '09:00', close: '17:00', closed: false },
      thursday: { open: '09:00', close: '17:00', closed: false },
      friday: { open: '09:00', close: '17:00', closed: false },
      saturday: { open: '09:00', close: '13:00', closed: false },
      sunday: { open: '00:00', close: '00:00', closed: true },
    },
    rating: 4.8,
    reviewCount: 89,
    distance: 1.2,
    contactClicks: 32,
    verified: true,
    amenities: ['Consultation', 'Meal Planning', 'Online Support', 'Group Sessions'],
  },
  {
    id: '3',
    name: 'Serenity Yoga Studio',
    category: 'yoga',
    description: 'Peaceful yoga studio offering Hatha, Vinyasa, and restorative yoga classes for all levels.',
    address: '789 Hampstead Heath Rd',
    postcode: 'NW3 4EF',
    phone: '+44 20 3456 7890',
    email: 'namaste@serenityyoga.co.uk',
    website: 'https://serenityyoga.co.uk',
    operatingHours: {
      monday: { open: '07:00', close: '21:00', closed: false },
      tuesday: { open: '07:00', close: '21:00', closed: false },
      wednesday: { open: '07:00', close: '21:00', closed: false },
      thursday: { open: '07:00', close: '21:00', closed: false },
      friday: { open: '07:00', close: '21:00', closed: false },
      saturday: { open: '08:00', close: '18:00', closed: false },
      sunday: { open: '09:00', close: '17:00', closed: false },
    },
    rating: 4.7,
    reviewCount: 156,
    distance: 2.1,
    contactClicks: 67,
    verified: true,
    amenities: ['Mat Rental', 'Changing Rooms', 'Meditation Room', 'Workshop Space'],
  },
  {
    id: '4',
    name: 'Boots Pharmacy',
    category: 'pharmacy',
    description: 'Full-service pharmacy with prescription services, health consultations, and wellness products.',
    address: '321 Oxford Street',
    postcode: 'W1C 5GH',
    phone: '+44 20 4567 8901',
    email: 'oxford.street@boots.co.uk',
    website: 'https://boots.com',
    operatingHours: {
      monday: { open: '08:00', close: '20:00', closed: false },
      tuesday: { open: '08:00', close: '20:00', closed: false },
      wednesday: { open: '08:00', close: '20:00', closed: false },
      thursday: { open: '08:00', close: '20:00', closed: false },
      friday: { open: '08:00', close: '20:00', closed: false },
      saturday: { open: '09:00', close: '18:00', closed: false },
      sunday: { open: '11:00', close: '17:00', closed: false },
    },
    rating: 4.3,
    reviewCount: 203,
    distance: 0.5,
    contactClicks: 78,
    verified: true,
    amenities: ['Prescription Service', 'Health Checks', 'Vaccination', 'Online Orders'],
  },
  {
    id: '5',
    name: 'London Mental Health Clinic',
    category: 'mental_health',
    description: 'Professional mental health services including therapy, counseling, and psychological assessments.',
    address: '654 Harley Street',
    postcode: 'W1G 8IJ',
    phone: '+44 20 5678 9012',
    email: 'appointments@lmhc.co.uk',
    website: 'https://londonmentalhealthclinic.co.uk',
    operatingHours: {
      monday: { open: '09:00', close: '18:00', closed: false },
      tuesday: { open: '09:00', close: '18:00', closed: false },
      wednesday: { open: '09:00', close: '18:00', closed: false },
      thursday: { open: '09:00', close: '18:00', closed: false },
      friday: { open: '09:00', close: '18:00', closed: false },
      saturday: { open: '10:00', close: '14:00', closed: false },
      sunday: { open: '00:00', close: '00:00', closed: true },
    },
    rating: 4.9,
    reviewCount: 67,
    distance: 1.8,
    contactClicks: 23,
    verified: true,
    amenities: ['Private Sessions', 'Online Therapy', 'Group Therapy', 'Emergency Support'],
  },
];

const BusinessDirectoryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [businesses, setBusinesses] = useState<BusinessType[]>(SAMPLE_BUSINESSES);
  const [filteredBusinesses, setFilteredBusinesses] = useState<BusinessType[]>(SAMPLE_BUSINESSES);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'distance' | 'rating' | 'name'>('distance');
  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [filters, setFilters] = useState<FilterState>({
    category: 'all',
    location: '',
    rating: 0,
    distance: 10,
    priceRange: '',
    amenities: [],
  });

  useEffect(() => {
    // Check for category from URL params (e.g., from ASCVD results page)
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
      setFilters(prev => ({ ...prev, category: categoryParam }));
    }
  }, [searchParams]);

  useEffect(() => {
    filterAndSortBusinesses();
  }, [searchQuery, selectedCategory, sortBy, filters]);

  const filterAndSortBusinesses = () => {
    let filtered = businesses;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(business => 
        business.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        business.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        business.address.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(business => business.category === selectedCategory);
    }

    // Filter by rating
    if (filters.rating > 0) {
      filtered = filtered.filter(business => business.rating >= filters.rating);
    }

    // Filter by distance
    if (filters.distance < 10) {
      filtered = filtered.filter(business => (business.distance || 0) <= filters.distance);
    }

    // Sort businesses
    filtered.sort((a, b) => {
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

    setFilteredBusinesses(filtered);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setFilters(prev => ({ ...prev, category }));
  };

  const toggleFavorite = (businessId: string) => {
    setFavorites(prev => 
      prev.includes(businessId) 
        ? prev.filter(id => id !== businessId)
        : [...prev, businessId]
    );
  };

  const handleContactClick = (business: BusinessType, type: 'phone' | 'email' | 'website') => {
    // In real app, this would log the contact click for analytics
    console.log(`Contact clicked: ${type} for ${business.name}`);
    
    switch (type) {
      case 'phone':
        window.open(`tel:${business.phone}`);
        break;
      case 'email':
        window.open(`mailto:${business.email}`);
        break;
      case 'website':
        window.open(business.website, '_blank');
        break;
    }
  };

  const getCategoryIcon = (categoryId: string) => {
    switch (categoryId) {
      case 'gyms': return <FitnessCenter />;
      case 'nutrition': return <Restaurant />;
      case 'yoga': return <SelfImprovement />;
      case 'pharmacy': return <LocalPharmacy />;
      case 'medical': return <MedicalServices />;
      case 'mental_health': return <Psychology />;
      default: return <Business />;
    }
  };

  const isOpen = (business: BusinessType) => {
    const now = new Date();
    const day = now.toLocaleDateString('en-US', { weekday: 'lowercase' });
    const currentTime = now.toTimeString().slice(0, 5);
    
    const todayHours = business.operatingHours[day];
    if (!todayHours || todayHours.closed) return false;
    
    return currentTime >= todayHours.open && currentTime <= todayHours.close;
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
              Wellness Directory
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Discover trusted wellness services in London - from fitness centers to mental health support
            </Typography>
          </Box>
          <Box display="flex" gap={1}>
            <Button
              variant={showFilters ? "contained" : "outlined"}
              startIcon={<FilterList />}
              onClick={() => setShowFilters(!showFilters)}
            >
              Filters
            </Button>
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Sort by</InputLabel>
              <Select
                value={sortBy}
                label="Sort by"
                onChange={(e) => setSortBy(e.target.value as any)}
              >
                <MenuItem value="distance">Distance</MenuItem>
                <MenuItem value="rating">Rating</MenuItem>
                <MenuItem value="name">Name</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        {/* Search Bar */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <TextField
            fullWidth
            placeholder="Search for wellness services, businesses, or locations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
        </Paper>

        {/* Filters */}
        <Collapse in={showFilters}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>Filters</Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Minimum Rating</InputLabel>
                  <Select
                    value={filters.rating}
                    label="Minimum Rating"
                    onChange={(e) => setFilters(prev => ({ ...prev, rating: Number(e.target.value) }))}
                  >
                    <MenuItem value={0}>Any Rating</MenuItem>
                    <MenuItem value={3}>3+ Stars</MenuItem>
                    <MenuItem value={4}>4+ Stars</MenuItem>
                    <MenuItem value={4.5}>4.5+ Stars</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth size="small">
                  <InputLabel>Distance</InputLabel>
                  <Select
                    value={filters.distance}
                    label="Distance"
                    onChange={(e) => setFilters(prev => ({ ...prev, distance: Number(e.target.value) }))}
                  >
                    <MenuItem value={1}>Within 1 mile</MenuItem>
                    <MenuItem value={2}>Within 2 miles</MenuItem>
                    <MenuItem value={5}>Within 5 miles</MenuItem>
                    <MenuItem value={10}>Within 10 miles</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Location/Postcode"
                  value={filters.location}
                  onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., SW1A 1AA"
                />
              </Grid>
            </Grid>
          </Paper>
        </Collapse>

        {/* Category Tabs */}
        <Paper sx={{ mb: 3 }}>
          <Tabs
            value={selectedCategory}
            onChange={(_, value) => handleCategoryChange(value)}
            variant="scrollable"
            scrollButtons="auto"
          >
            {CATEGORIES.map((category) => (
              <Tab
                key={category.id}
                value={category.id}
                icon={getCategoryIcon(category.id)}
                label={
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {category.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {category.businessCount} businesses
                    </Typography>
                  </Box>
                }
                sx={{ minHeight: 80 }}
              />
            ))}
          </Tabs>
        </Paper>

        {/* Results Summary */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="body1" color="text.secondary">
            Found {filteredBusinesses.length} wellness services
            {selectedCategory !== 'all' && ` in ${CATEGORIES.find(c => c.id === selectedCategory)?.name}`}
          </Typography>
          <Box>
            {filteredBusinesses.length === 0 && (
              <Alert severity="info" sx={{ mb: 2 }}>
                No businesses found matching your criteria. Try adjusting your filters or search terms.
              </Alert>
            )}
          </Box>
        </Box>

        {/* Business Grid */}
        <Grid container spacing={3}>
          {filteredBusinesses.map((business, index) => (
            <Grid item xs={12} md={6} lg={4} key={business.id}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="div"
                      sx={{
                        height: 200,
                        bgcolor: 'grey.200',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main' }}>
                        {getCategoryIcon(business.category)}
                      </Avatar>
                    </CardMedia>
                    <Box sx={{ position: 'absolute', top: 8, right: 8 }}>
                      <IconButton
                        size="small"
                        sx={{ bgcolor: 'white', '&:hover': { bgcolor: 'grey.100' } }}
                        onClick={() => toggleFavorite(business.id)}
                      >
                        {favorites.includes(business.id) ? (
                          <Favorite color="error" />
                        ) : (
                          <FavoriteBorder />
                        )}
                      </IconButton>
                    </Box>
                    {business.verified && (
                      <Chip
                        icon={<Verified />}
                        label="Verified"
                        size="small"
                        color="primary"
                        sx={{
                          position: 'absolute',
                          top: 8,
                          left: 8,
                        }}
                      />
                    )}
                  </Box>

                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                      <Typography variant="h6" fontWeight={600} noWrap>
                        {business.name}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Star sx={{ color: 'warning.main', fontSize: 16 }} />
                        <Typography variant="body2" fontWeight={600}>
                          {business.rating}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          ({business.reviewCount})
                        </Typography>
                      </Box>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {business.address} • {business.distance}mi away
                      </Typography>
                    </Box>

                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                      <Schedule sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Chip
                        label={isOpen(business) ? 'Open' : 'Closed'}
                        size="small"
                        color={isOpen(business) ? 'success' : 'default'}
                      />
                    </Box>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {business.description}
                    </Typography>

                    <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
                      {business.amenities.slice(0, 3).map((amenity, idx) => (
                        <Chip
                          key={idx}
                          label={amenity}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                      {business.amenities.length > 3 && (
                        <Chip
                          label={`+${business.amenities.length - 3} more`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </CardContent>

                  <CardActions sx={{ p: 2, pt: 0 }}>
                    <Grid container spacing={1}>
                      <Grid item xs={4}>
                        <Button
                          fullWidth
                          size="small"
                          startIcon={<Call />}
                          onClick={() => handleContactClick(business, 'phone')}
                        >
                          Call
                        </Button>
                      </Grid>
                      <Grid item xs={4}>
                        <Button
                          fullWidth
                          size="small"
                          startIcon={<Mail />}
                          onClick={() => handleContactClick(business, 'email')}
                        >
                          Email
                        </Button>
                      </Grid>
                      <Grid item xs={4}>
                        <Button
                          fullWidth
                          size="small"
                          startIcon={<Language />}
                          onClick={() => handleContactClick(business, 'website')}
                        >
                          Website
                        </Button>
                      </Grid>
                    </Grid>
                  </CardActions>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        {/* Load More Button */}
        {filteredBusinesses.length > 0 && (
          <Box display="flex" justifyContent="center" mt={4}>
            <Button variant="outlined" size="large">
              Load More Businesses
            </Button>
          </Box>
        )}

        {/* Info Section */}
        <Paper sx={{ p: 3, mt: 4, bgcolor: 'background.default' }}>
          <Typography variant="h6" gutterBottom>
            About Our Wellness Directory
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Box display="flex" alignItems="center" mb={1}>
                <Verified color="primary" sx={{ mr: 1 }} />
                <Typography variant="subtitle2" fontWeight={600}>
                  Verified Businesses
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                All businesses are verified for authenticity and quality standards.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box display="flex" alignItems="center" mb={1}>
                <LocationOn color="primary" sx={{ mr: 1 }} />
                <Typography variant="subtitle2" fontWeight={600}>
                  London Focus
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Curated selection of wellness services across all London boroughs.
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box display="flex" alignItems="center" mb={1}>
                <Star color="primary" sx={{ mr: 1 }} />
                <Typography variant="subtitle2" fontWeight={600}>
                  Quality Rated
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Real reviews and ratings from verified customers.
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      </motion.div>
    </Container>
  );
};

export default BusinessDirectoryPage;