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
  Tabs,
  Tab,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Chip
} from '@mui/material';
import { 
  CalendarToday as CalendarIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';
import { format, parseISO, eachDayOfInterval, isWithinInterval, startOfDay, endOfDay } from 'date-fns';

const TripCalendar = () => {
  const { tripId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  
  const [trip, setTrip] = useState(null);
  const [stops, setStops] = useState([]);
  const [activities, setActivities] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' or 'timeline'

  useEffect(() => {
    const fetchTripData = async () => {
      try {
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
        setError('Failed to load trip details');
        setLoading(false);
        console.error(err);
      }
    };

    if (token && tripId) {
      fetchTripData();
    }
  }, [token, tripId]);

  const formatDateRange = (start, end) => {
    const startDate = format(parseISO(start), 'MMM d, yyyy');
    const endDate = format(parseISO(end), 'MMM d, yyyy');
    return `${startDate} - ${endDate}`;
  };

  const formatDate = (date) => {
    return format(parseISO(date), 'EEE, MMM d');
  };

  const getActivitiesForDate = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const allActivities = [];
    
    stops.forEach(stop => {
      const stopStart = parseISO(stop.start_date);
      const stopEnd = parseISO(stop.end_date);
      
      if (isWithinInterval(date, { start: stopStart, end: stopEnd })) {
        const stopActivities = activities[stop.id] || [];
        stopActivities.forEach(activity => {
          // If the activity has specific datetime, check if it matches the date
          if (activity.start_datetime) {
            const activityDate = startOfDay(parseISO(activity.start_datetime));
            if (format(activityDate, 'yyyy-MM-dd') === dateStr) {
              allActivities.push({ ...activity, stopName: stop.name });
            }
          } else {
            // Otherwise, associate it with the stop date
            allActivities.push({ ...activity, stopName: stop.name });
          }
        });
      }
    });
    
    return allActivities;
  };

  const handleViewModeChange = (event, newValue) => {
    setViewMode(newValue);
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Loading trip calendar...</Typography>
      </Container>
    );
  }

  if (!trip) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Trip not found</Typography>
      </Container>
    );
  }

  const tripStart = parseISO(trip.start_date);
  const tripEnd = parseISO(trip.end_date);
  const allTripDays = eachDayOfInterval({ start: tripStart, end: tripEnd });

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          {trip?.name} - Calendar View
        </Typography>
        <Button 
          variant="outlined" 
          onClick={() => navigate(`/itinerary-builder/${tripId}`)}
        >
          Edit Itinerary
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Trip Details
        </Typography>
        <Typography variant="body1">
          <strong>Dates:</strong> {formatDateRange(trip.start_date, trip.end_date)}
        </Typography>
        {trip?.total_budget && (
          <Typography variant="body1">
            <strong>Budget:</strong> ${trip.total_budget}
          </Typography>
        )}
      </Paper>

      <Paper sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={viewMode} 
            onChange={handleViewModeChange} 
            aria-label="trip view mode"
          >
            <Tab icon={<CalendarIcon />} label="Calendar" value="calendar" />
            <Tab icon={<TimelineIcon />} label="Timeline" value="timeline" />
          </Tabs>
        </Box>
      </Paper>

      {viewMode === 'calendar' ? (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Trip Calendar
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 2 }}>
            {allTripDays.map((day, index) => {
              const dayActivities = getActivitiesForDate(day);
              const dayStops = stops.filter(stop => {
                const stopStart = parseISO(stop.start_date);
                const stopEnd = parseISO(stop.end_date);
                return isWithinInterval(day, { start: stopStart, end: stopEnd });
              });
              
              return (
                <Card key={index} sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {formatDate(day)}
                    </Typography>
                    
                    {dayStops.length > 0 && (
                      <Box sx={{ mb: 1 }}>
                        <Typography variant="subtitle2" color="textSecondary">
                          Stops:
                        </Typography>
                        {dayStops.map(stop => (
                          <Chip 
                            key={stop.id} 
                            label={stop.name} 
                            size="small" 
                            color="primary" 
                            variant="outlined" 
                            sx={{ mr: 1, mb: 1 }}
                          />
                        ))}
                      </Box>
                    )}
                    
                    {dayActivities.length > 0 && (
                      <Box>
                        <Typography variant="subtitle2" color="textSecondary">
                          Activities:
                        </Typography>
                        <List dense>
                          {dayActivities.map((activity, idx) => (
                            <ListItem key={idx}>
                              <ListItemText 
                                primary={activity.name}
                                secondary={`${activity.category} | $${activity.cost}`}
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}
                    
                    {dayActivities.length === 0 && dayStops.length === 0 && (
                      <Typography variant="body2" color="textSecondary">
                        No activities planned
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        </Paper>
      ) : (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Trip Timeline
          </Typography>
          <List>
            {stops.map((stop, index) => {
              const stopActivities = activities[stop.id] || [];
              return (
                <ListItem key={stop.id} alignItems="flex-start" sx={{ mb: 2 }}>
                  <ListItemText
                    primary={
                      <React.Fragment>
                        <Typography variant="h6" component="span">
                          {index + 1}. {stop.name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary" sx={{ ml: 1 }}>
                          ({formatDateRange(stop.start_date, stop.end_date)})
                        </Typography>
                      </React.Fragment>
                    }
                    secondary={
                      <React.Fragment>
                        <Typography component="span" variant="body2" color="textPrimary">
                          {stop.country && `Country: ${stop.country}`}
                        </Typography>
                        <br />
                        {stopActivities.length > 0 ? (
                          <List dense>
                            {stopActivities.map(activity => (
                              <ListItem key={activity.id}>
                                <ListItemText 
                                  primary={activity.name}
                                  secondary={`${activity.category} | $${activity.cost}`}
                                />
                              </ListItem>
                            ))}
                          </List>
                        ) : (
                          <Typography variant="body2" color="textSecondary">
                            No activities planned
                          </Typography>
                        )}
                      </React.Fragment>
                    }
                  />
                </ListItem>
              );
            })}
          </List>
        </Paper>
      )}
    </Container>
  );
};

export default TripCalendar;