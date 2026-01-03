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
  Avatar,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { format, parseISO } from 'date-fns';

const MyTrips = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tripToDelete, setTripToDelete] = useState(null);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await axios.get('/api/trips');
        setTrips(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load trips');
        setLoading(false);
        console.error(err);
      }
    };

    if (token) {
      fetchTrips();
    }
  }, [token]);

  const handleDeleteClick = (trip) => {
    setTripToDelete(trip);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await axios.delete(`/api/trips/${tripToDelete.id}`);
      setTrips(trips.filter(trip => trip.id !== tripToDelete.id));
      setDeleteDialogOpen(false);
      setTripToDelete(null);
    } catch (err) {
      setError('Failed to delete trip');
      console.error(err);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setTripToDelete(null);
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

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        My Trips
      </Typography>
      
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Typography>Loading your trips...</Typography>
      ) : trips.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            You don't have any trips yet
          </Typography>
          <Typography variant="body1" color="textSecondary" sx={{ mb: 2 }}>
            Create your first trip to start planning your adventures!
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            onClick={() => navigate('/create-trip')}
          >
            Plan New Trip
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
                <CardActions sx={{ justifyContent: 'space-between' }}>
                  <Box>
                    <Button 
                      size="small" 
                      onClick={() => navigate(`/itinerary-builder/${trip.id}`)}
                    >
                      Edit
                    </Button>
                    <Button 
                      size="small" 
                      onClick={() => navigate(`/itinerary-view/${trip.id}`)}
                    >
                      View
                    </Button>
                  </Box>
                  <IconButton 
                    aria-label="delete" 
                    color="error"
                    onClick={() => handleDeleteClick(trip)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {"Delete Trip?"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete the trip "{tripToDelete?.name}"? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MyTrips;