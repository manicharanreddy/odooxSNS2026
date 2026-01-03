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
  CardContent,
  CardActions,
  IconButton,
  Grid,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Chip
} from '@mui/material';
import { 
  Add as AddIcon, 
  Delete as DeleteIcon, 
  DragHandle as DragHandleIcon,
  Edit as EditIcon
} from '@mui/icons-material';
import { format, parseISO } from 'date-fns';

const ItineraryBuilder = () => {
  const { tripId } = useParams();
  const { token } = useAuth();
  const navigate = useNavigate();
  
  const [trip, setTrip] = useState(null);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // State for adding new stop
  const [newStop, setNewStop] = useState({
    name: '',
    country: '',
    startDate: null,
    endDate: null
  });
  const [showAddStopForm, setShowAddStopForm] = useState(false);
  
  // State for editing stop
  const [editingStop, setEditingStop] = useState(null);
  const [editStopData, setEditStopData] = useState({
    name: '',
    country: '',
    startDate: null,
    endDate: null
  });

  useEffect(() => {
    const fetchTripAndStops = async () => {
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
        
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load trip details');
        setLoading(false);
        console.error(err);
      }
    };

    if (token && tripId) {
      fetchTripAndStops();
    }
  }, [token, tripId]);

  const handleAddStop = async () => {
    if (!newStop.name || !newStop.startDate || !newStop.endDate) {
      setError('Please fill in all required fields');
      return;
    }
    
    // Validate tripId before adding stop
    if (!tripId || typeof tripId !== 'string' || tripId.length !== 24 || !/^[0-9a-fA-F]+$/.test(tripId)) {
      setError('Invalid trip ID');
      return;
    }

    try {
      const stopData = {
        tripId,
        name: newStop.name,
        country: newStop.country,
        startDate: newStop.startDate,
        endDate: newStop.endDate,
        orderIndex: stops.length // Add to end of list
      };

      const response = await axios.post('/api/stops', stopData);
      setStops([...stops, response.data]);
      setNewStop({ name: '', country: '', startDate: null, endDate: null });
      setShowAddStopForm(false);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add stop');
      console.error(err);
    }
  };

  const handleUpdateStop = async () => {
    if (!editStopData.name || !editStopData.startDate || !editStopData.endDate) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      const response = await axios.put(`/api/stops/${editingStop.id}`, {
        name: editStopData.name,
        country: editStopData.country,
        startDate: editStopData.startDate,
        endDate: editStopData.endDate
      });

      setStops(stops.map(stop => 
        stop.id === editingStop.id ? response.data : stop
      ));
      
      setEditingStop(null);
      setEditStopData({ name: '', country: '', startDate: null, endDate: null });
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update stop');
      console.error(err);
    }
  };

  const handleDeleteStop = async (stopId) => {
    try {
      await axios.delete(`/api/stops/${stopId}`);
      setStops(stops.filter(stop => stop.id !== stopId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete stop');
      console.error(err);
    }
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

  const handleViewActivities = (stopId) => {
    navigate(`/itinerary-builder/${tripId}/stop/${stopId}/activities`);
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
          {trip?.name} - Itinerary Builder
        </Typography>
        <Button 
          variant="outlined" 
          onClick={() => navigate(`/itinerary-view/${tripId}`)}
        >
          View Itinerary
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Trip Details
        </Typography>
        <Typography variant="body1">
          <strong>Dates:</strong> {trip && formatDateRange(trip.startDate, trip.endDate)}
        </Typography>
        {trip?.totalBudget && (
          <Typography variant="body1">
            <strong>Budget:</strong> ${trip.totalBudget}
          </Typography>
        )}
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h6" component="h2">
          Stops
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={() => setShowAddStopForm(true)}
        >
          Add Stop
        </Button>
      </Box>

      {showAddStopForm && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Add New Stop
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="City Name"
                value={newStop.name}
                onChange={(e) => setNewStop({ ...newStop, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Country"
                value={newStop.country}
                onChange={(e) => setNewStop({ ...newStop, country: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Start Date"
                type="date"
                value={newStop.startDate || ''}
                onChange={(e) => setNewStop({ ...newStop, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="End Date"
                type="date"
                value={newStop.endDate || ''}
                onChange={(e) => setNewStop({ ...newStop, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Button 
              variant="outlined" 
              onClick={() => {
                setShowAddStopForm(false);
                setNewStop({ name: '', country: '', startDate: null, endDate: null });
              }}
              sx={{ mr: 1 }}
            >
              Cancel
            </Button>
            <Button 
              variant="contained" 
              onClick={handleAddStop}
            >
              Add Stop
            </Button>
          </Box>
        </Paper>
      )}

      {editingStop && (
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Edit Stop: {editingStop.name}
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="City Name"
                value={editStopData.name}
                onChange={(e) => setEditStopData({ ...editStopData, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Country"
                value={editStopData.country}
                onChange={(e) => setEditStopData({ ...editStopData, country: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="Start Date"
                type="date"
                value={editStopData.startDate || ''}
                onChange={(e) => setEditStopData({ ...editStopData, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                required
                label="End Date"
                type="date"
                value={editStopData.endDate || ''}
                onChange={(e) => setEditStopData({ ...editStopData, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
            <Button 
              variant="outlined" 
              onClick={() => {
                setEditingStop(null);
                setEditStopData({ name: '', country: '', startDate: null, endDate: null });
              }}
              sx={{ mr: 1 }}
            >
              Cancel
            </Button>
            <Button 
              variant="contained" 
              onClick={handleUpdateStop}
            >
              Update Stop
            </Button>
          </Box>
        </Paper>
      )}

      {stops.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" color="textSecondary" gutterBottom>
            No stops added yet
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Add your first stop to start building your itinerary!
          </Typography>
        </Box>
      ) : (
        <List>
          {stops.map((stop, index) => (
            <ListItem key={stop.id} sx={{ mb: 2 }}>
              <Card sx={{ width: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <DragHandleIcon sx={{ mr: 2, color: 'action.active', cursor: 'move' }} />
                    <Typography variant="h6" component="h3">
                      {stop.name}
                      {stop.country && (
                        <Typography variant="subtitle2" component="span" sx={{ ml: 1, color: 'text.secondary' }}>
                          ({stop.country})
                        </Typography>
                      )}
                    </Typography>
                  </Box>
                  <Typography color="textSecondary" gutterBottom>
                    {formatDateRange(stop.startDate, stop.endDate)}
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Chip 
                      label="View Activities" 
                      size="small" 
                      clickable
                      onClick={() => handleViewActivities(stop.id)}
                      sx={{ mr: 1 }}
                    />
                    <Chip 
                      label={`Order: ${stop.order_index || 0}`} 
                      size="small" 
                      variant="outlined" 
                    />
                  </Box>
                </CardContent>
                <CardActions>
                  <IconButton 
                    aria-label="edit" 
                    onClick={() => {
                      setEditingStop(stop);
                      setEditStopData({
                        name: stop.name,
                        country: stop.country,
                        startDate: stop.startDate,
                        endDate: stop.endDate
                      });
                    }}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton 
                    aria-label="delete" 
                    color="error"
                    onClick={() => handleDeleteStop(stop.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </ListItem>
          ))}
        </List>
      )}
    </Container>
  );
};

export default ItineraryBuilder;