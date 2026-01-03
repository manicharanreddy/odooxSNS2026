import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
  Container, 
  Typography, 
  Box, 
  Paper, 
  Button, 
  Alert,
  Card,
  Grid,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import { 
  ExpandMore as ExpandMoreIcon,
  CalendarToday as CalendarIcon,
  LocationOn as LocationIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
import { format, parseISO } from 'date-fns';

const ItineraryView = () => {
  const { tripId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  
  const [trip, setTrip] = useState(null);
  const [stops, setStops] = useState([]);
  const [activities, setActivities] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTripData = async () => {
      try {
        // Validate tripId before making API calls
        if (!tripId || typeof tripId !== 'string' || tripId.length !== 24 || !/^[0-9a-fA-F]+$/.test(tripId)) {
          setError('Invalid trip ID');
          setLoading(false);
          return;
        }
        
        // Fetch trip details
        const tripResponse = await axios.get(`/api/trips/${tripId}`);
        setTrip(tripResponse.data);
        
        // Fetch stops for the trip
        const stopsResponse = await axios.get(`/api/stops/trip/${tripId}`);
        setStops(stopsResponse.data);
        
        // Fetch activities for each stop
        const activitiesByStop = {};
        for (const stop of stopsResponse.data) {
          const activitiesResponse = await axios.get(`/api/activities/stop/${stop.id}`);
          activitiesByStop[stop.id] = activitiesResponse.data;
        }
        setActivities(activitiesByStop);
        
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load trip details');
        setLoading(false);
        console.error(err);
      }
    };

    if (token && tripId) {
      fetchTripData();
    }
  }, [token, tripId]);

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

  const formatDate = (date) => {
    if (!date) {
      return 'Date not set';
    }
    
    try {
      return format(parseISO(date), 'EEE, MMM d, yyyy');
    } catch (error) {
      return 'Invalid date format';
    }
  };

  const calculateTotalCost = () => {
    let total = 0;
    Object.values(activities).forEach(activityList => {
      activityList.forEach(activity => {
        total += parseFloat(activity.cost || 0);
      });
    });
    return total;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Loading itinerary...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          {trip?.name} - Itinerary
        </Typography>
        <Button 
          variant="contained" 
          onClick={() => navigate(`/itinerary-builder/${tripId}`)}
        >
          Edit Itinerary
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Trip Details
            </Typography>
            <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
              <CalendarIcon sx={{ mr: 1 }} /> 
              <strong>Dates:</strong> {trip && formatDateRange(trip.startDate, trip.endDate)}
            </Typography>
            {trip?.totalBudget && (
              <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <MoneyIcon sx={{ mr: 1 }} /> 
                <strong>Budget:</strong> ${trip.totalBudget}
              </Typography>
            )}
            <Typography variant="body1" sx={{ display: 'flex', alignItems: 'center' }}>
              <MoneyIcon sx={{ mr: 1 }} /> 
              <strong>Estimated Cost:</strong> ${calculateTotalCost().toFixed(2)}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom>
              Trip Summary
            </Typography>
            <Typography variant="body1">
              <strong>Destinations:</strong> {stops.length} stops
            </Typography>
            <Typography variant="body1">
              <strong>Activities:</strong> {Object.values(activities).reduce((sum, list) => sum + list.length, 0)} activities
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="h5" component="h2" gutterBottom>
        Trip Stops
      </Typography>

      {stops.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            No stops added to this trip
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Add stops to build your itinerary!
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {stops.map((stop) => (
            <Grid item xs={12} key={stop.id}>
              <Paper sx={{ p: 3, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LocationIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6" component="h3">
                    {stop.name}
                    {stop.country && (
                      <Typography variant="subtitle2" component="span" sx={{ ml: 1, color: 'text.secondary' }}>
                        ({stop.country})
                      </Typography>
                    )}
                  </Typography>
                </Box>
                <Typography variant="body1" color="textSecondary" gutterBottom>
                  {formatDateRange(stop.startDate, stop.endDate)}
                </Typography>
                
                <Accordion sx={{ mt: 2 }}>
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls={`activities-content-${stop.id}`}
                    id={`activities-header-${stop.id}`}
                  >
                    <Typography>Activities ({activities[stop.id]?.length || 0})</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    {activities[stop.id] && activities[stop.id].length > 0 ? (
                      <List>
                        {activities[stop.id].map((activity) => (
                          <ListItem key={activity.id} sx={{ mb: 1 }}>
                            <ListItemText
                              primary={activity.name}
                              secondary={
                                <React.Fragment>
                                  <Typography component="span" variant="body2" color="textPrimary">
                                    {activity.description}
                                  </Typography>
                                  <br />
                                  <Typography component="span" variant="caption" color="textSecondary">
                                    Category: {activity.category} | Cost: ${activity.cost}
                                  </Typography>
                                </React.Fragment>
                              }
                            />
                            <Chip 
                              label={activity.category} 
                              size="small" 
                              color="primary" 
                              variant="outlined" 
                            />
                          </ListItem>
                        ))}
                      </List>
                    ) : (
                      <Typography variant="body2" color="textSecondary">
                        No activities planned for this stop
                      </Typography>
                    )}
                  </AccordionDetails>
                </Accordion>
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default ItineraryView;