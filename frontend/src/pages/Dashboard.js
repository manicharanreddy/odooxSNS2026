import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
  Container, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  CardActions, 
  Button, 
  Box,
  Alert,
  Chip,
  Avatar
} from '@mui/material';
import { format, parseISO } from 'date-fns';
import { 
  LocationOn as LocationOnIcon,
  Explore as ExploreIcon,
  Star as StarIcon,
  Add as AddIcon,
  TripOrigin as TripOriginIcon
} from '@mui/icons-material';
import { CircularProgress } from '@mui/material';

const Dashboard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRecentTrips = async () => {
      try {
        const response = await axios.get('/api/trips');
        setTrips(response.data.slice(0, 3)); // Get only the 3 most recent trips
        setLoading(false);
      } catch (err) {
        setError('Failed to load recent trips');
        setLoading(false);
        console.error(err);
      }
    };

    if (token) {
      fetchRecentTrips();
    }
  }, [token]);

  const handlePlanNewTrip = () => {
    navigate('/create-trip');
  };

  const formatDateRange = (start, end) => {
    if (!start || !end) {
      return 'Date range not set';
    }
    
    try {
      const startDate = format(parseISO(start), 'MMM d, yyyy');
      const endDate = format(parseISO(end), 'MMM d, yyyy');
      return `${startDate} - ${endDate}`;
    } catch (error) {
      return 'Invalid date format';
    }
  };

  // Recommended destinations data
  const recommendedDestinations = [
    {
      id: 1,
      name: "Paris, France",
      description: "Experience the romance of the City of Light with its iconic landmarks, world-class museums, and exquisite cuisine.",
      image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      rating: 4.9,
      popular: true
    },
    {
      id: 2,
      name: "Tokyo, Japan",
      description: "Discover the perfect blend of traditional culture and cutting-edge technology in this vibrant metropolis.",
      image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      rating: 4.8,
      popular: true
    },
    {
      id: 3,
      name: "New York, USA",
      description: "The city that never sleeps offers endless opportunities for culture, shopping, dining, and entertainment.",
      image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      rating: 4.7,
      popular: true
    },
    {
      id: 4,
      name: "Bali, Indonesia",
      description: "Tropical paradise with stunning beaches, lush rice terraces, and rich cultural heritage.",
      image: "https://images.unsplash.com/photo-1516126212130-a8c38f16fb8d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      rating: 4.9,
      popular: true
    },
    {
      id: 5,
      name: "Santorini, Greece",
      description: "Breathtaking island with whitewashed buildings, stunning sunsets, and crystal-clear waters.",
      image: "https://images.unsplash.com/photo-1561294255-38e4d427a9b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      rating: 4.9,
      popular: true
    },
    {
      id: 6,
      name: "Kyoto, Japan",
      description: "Ancient temples, traditional gardens, and beautiful cherry blossoms make this a must-visit destination.",
      image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      rating: 4.8,
      popular: true
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ textAlign: 'center', mb: 6, px: 2 }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ color: 'primary.main', fontWeight: 600 }}>
          Welcome, {user?.firstName || user?.username}!
        </Typography>
        <Typography variant="h6" color="textSecondary" sx={{ mb: 3 }}>
          Ready for your next adventure? Let's explore the world together.
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
          <Button 
            variant="contained" 
            color="primary" 
            size="large" 
            startIcon={<LocationOnIcon />}
            onClick={handlePlanNewTrip}
            sx={{ borderRadius: 3, px: 4 }}
          >
            Plan New Trip
          </Button>
          <Button 
            variant="outlined" 
            color="secondary" 
            size="large" 
            startIcon={<ExploreIcon />}
            onClick={() => window.scrollTo({ top: 800, behavior: 'smooth' })}
            sx={{ borderRadius: 3, px: 4 }}
          >
            Explore Destinations
          </Button>
        </Box>
      </Box>

      {/* Recommended Destinations Section */}
      <Box sx={{ mb: 6 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography variant="h4" component="h2" sx={{ color: 'primary.main', fontWeight: 600 }}>
            Recommended Destinations
          </Typography>
          <Chip 
            label="Popular" 
            color="primary" 
            variant="outlined" 
            sx={{ borderRadius: 2 }}
          />
        </Box>
        
        <Grid container spacing={3}>
          {recommendedDestinations.map((destination) => (
            <Grid item xs={12} sm={6} md={4} key={destination.id}>
              <Card 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: 4
                  }
                }}
              >
                <Box
                  component="img"
                  sx={{
                    height: 200,
                    width: '100%',
                    objectFit: 'cover',
                    borderTopLeftRadius: 'inherit',
                    borderTopRightRadius: 'inherit',
                  }}
                  src={destination.image}
                  alt={destination.name}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Typography variant="h6" component="h3" sx={{ flexGrow: 1 }}>
                      {destination.name}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <StarIcon sx={{ color: 'warning.main', fontSize: 16 }} />
                      <Typography variant="body2" sx={{ ml: 0.5 }}>
                        {destination.rating}
                      </Typography>
                    </Box>
                  </Box>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    {destination.description}
                  </Typography>
                  <Chip 
                    label="Popular" 
                    color="secondary" 
                    size="small" 
                    sx={{ borderRadius: 1 }}
                  />
                </CardContent>
                <CardActions sx={{ justifyContent: 'flex-end', p: 2 }}>
                  <Button size="small" color="primary">
                    View Details
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Recent Trips Section */}
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h2" sx={{ color: 'primary.main', fontWeight: 600 }}>
            Your Recent Trips
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={handlePlanNewTrip}
            startIcon={<AddIcon />}
          >
            Plan New Trip
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : trips.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <Box sx={{ mb: 3 }}>
              <TripOriginIcon sx={{ fontSize: 60, color: 'primary.main', opacity: 0.6 }} />
            </Box>
            <Typography variant="h6" color="textSecondary" gutterBottom>
              You don't have any trips yet
            </Typography>
            <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
              Create your first trip to start planning your adventures!
            </Typography>
            <Button 
              variant="contained" 
              color="primary" 
              onClick={handlePlanNewTrip}
              startIcon={<AddIcon />}
            >
              Plan Your First Trip
            </Button>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {trips.map((trip) => (
              <Grid item xs={12} md={4} key={trip.id}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                        {trip.name.charAt(0)}
                      </Avatar>
                      <Typography variant="h6" component="h2">
                        {trip.name}
                      </Typography>
                    </Box>
                    <Typography color="textSecondary" gutterBottom>
                      {formatDateRange(trip.startDate, trip.endDate)}
                    </Typography>
                    {trip.description && (
                      <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                        {trip.description.length > 100 
                          ? `${trip.description.substring(0, 100)}...` 
                          : trip.description}
                      </Typography>
                    )}
                    {trip.totalBudget && (
                      <Box sx={{ mt: 2 }}>
                        <Chip 
                          label={`Budget: $${trip.totalBudget}`} 
                          size="small" 
                          color="primary" 
                          variant="outlined" 
                        />
                      </Box>
                    )}
                  </CardContent>
                  <CardActions>
                    <Button 
                      size="small" 
                      onClick={() => navigate(`/itinerary-builder/${trip.id}`)}
                    >
                      View/Edit
                    </Button>
                    <Button 
                      size="small" 
                      onClick={() => navigate(`/itinerary-view/${trip.id}`)}
                    >
                      View Plan
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Container>
  );
};

export default Dashboard;