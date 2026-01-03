import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
  Container, 
  Typography, 
  TextField, 
  Button, 
  Box, 
  Alert,
  Grid,
  Paper
} from '@mui/material';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

const CreateTrip = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    startDate: null,
    endDate: null,
    totalBudget: '',
    description: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleDateChange = (date, field) => {
    setFormData({ ...formData, [field]: date });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validate dates
    if (!formData.startDate || !formData.endDate) {
      setError('Please select both start and end dates');
      setLoading(false);
      return;
    }

    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      setError('End date must be after start date');
      setLoading(false);
      return;
    }

    try {
      const tripData = {
        name: formData.name,
        startDate: formData.startDate,
        endDate: formData.endDate,
        totalBudget: formData.totalBudget ? parseFloat(formData.totalBudget) : null,
        description: formData.description
      };

      const response = await axios.post('/api/trips', tripData);
      
      // Check if response contains a valid ID
      if (!response.data || !response.data.id || typeof response.data.id !== 'string') {
        setError('Failed to create trip - invalid response');
        setLoading(false);
        return;
      }
      
      // Redirect to the itinerary builder for the new trip
      navigate(`/itinerary-builder/${response.data.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create trip');
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          Create New Trip
        </Typography>
        
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        
        <Box component="form" onSubmit={onSubmit}>
          <TextField
            fullWidth
            required
            label="Trip Name"
            name="name"
            value={formData.name}
            onChange={onChange}
            margin="normal"
          />
          
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="Start Date"
                  value={formData.startDate}
                  onChange={(date) => handleDateChange(date, 'startDate')}
                  renderInput={(params) => <TextField {...params} fullWidth required />}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DatePicker
                  label="End Date"
                  value={formData.endDate}
                  onChange={(date) => handleDateChange(date, 'endDate')}
                  renderInput={(params) => <TextField {...params} fullWidth required />}
                />
              </Grid>
            </Grid>
          </LocalizationProvider>
          
          <TextField
            fullWidth
            label="Total Budget ($)"
            name="totalBudget"
            type="number"
            value={formData.totalBudget}
            onChange={onChange}
            margin="normal"
            InputProps={{ inputProps: { min: 0, step: 0.01 } }}
          />
          
          <TextField
            fullWidth
            label="Description"
            name="description"
            multiline
            rows={3}
            value={formData.description}
            onChange={onChange}
            margin="normal"
          />
          
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
            <Button 
              variant="outlined" 
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              color="primary"
              disabled={loading}
            >
              {loading ? 'Creating Trip...' : 'Create Trip'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default CreateTrip;