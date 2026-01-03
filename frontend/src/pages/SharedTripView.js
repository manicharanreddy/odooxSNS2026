import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getSharedTrip } from '../services/shareService';
import { 
  Container, 
  Typography, 
  Box, 
  Paper, 
  Alert,
  Card,
  Grid,
  Chip,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import { format, parseISO } from 'date-fns';

const SharedTripView = () => {
  const { token } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSharedTrip = async () => {
      try {
        const tripData = await getSharedTrip(token);
        setTrip(tripData);
        setLoading(false);
      } catch (err) {
        setError('Failed to load shared trip');
        setLoading(false);
        console.error(err);
      }
    };

    if (token) {
      fetchSharedTrip();
    }
  }, [token]);

  const formatDateRange = (start, end) => {
    const startDate = format(parseISO(start), 'MMM d, yyyy');
    const endDate = format(parseISO(end), 'MMM d, yyyy');
    return `${startDate} - ${endDate}`;
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Loading shared itinerary...</Typography>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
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

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          {trip.name}
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Trip Details
        </Typography>
        <Typography variant="body1">
          <strong>Dates:</strong> {formatDateRange(trip.startDate, trip.endDate)}
        </Typography>
        {trip.description && (
          <Typography variant="body1" sx={{ mt: 1 }}>
            <strong>Description:</strong> {trip.description}
          </Typography>
        )}
      </Paper>

      <Typography variant="h5" component="h2" gutterBottom>
        Trip Stops
      </Typography>

      {trip.stops && trip.stops.length > 0 ? (
        <Grid container spacing={3}>
          {trip.stops.map((stop) => (
            <Grid item xs={12} key={stop.id}>
              <Paper sx={{ p: 3, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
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
                
                {stop.activities && stop.activities.length > 0 && (
                  <Box sx={{ mt: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      Activities
                    </Typography>
                    <List>
                      {stop.activities.map((activity) => (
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
                  </Box>
                )}
              </Paper>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            No stops added to this trip
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default SharedTripView;