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
  Grid,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const BudgetView = () => {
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

  // Calculate budget data
  const calculateBudgetData = () => {
    const categoryTotals = {};
    const stopTotals = {};
    let totalSpent = 0;
    let totalBudget = trip?.total_budget || 0;

    // Process activities to calculate totals by category and stop
    Object.entries(activities).forEach(([stopId, stopActivities]) => {
      const stop = stops.find(s => s.id === parseInt(stopId));
      if (!stop) return;

      let stopTotal = 0;
      
      stopActivities.forEach(activity => {
        const cost = parseFloat(activity.cost || 0);
        totalSpent += cost;
        stopTotal += cost;
        
        // Add to category total
        const category = activity.category || 'Other';
        if (!categoryTotals[category]) {
          categoryTotals[category] = 0;
        }
        categoryTotals[category] += cost;
      });
      
      // Store stop total
      stopTotals[stop.name] = stopTotal;
    });

    return {
      categoryTotals,
      stopTotals,
      totalSpent,
      totalBudget,
      remainingBudget: totalBudget - totalSpent
    };
  };

  const budgetData = calculateBudgetData();

  // Prepare chart data
  const pieChartData = {
    labels: Object.keys(budgetData.categoryTotals),
    datasets: [
      {
        label: 'Cost by Category',
        data: Object.values(budgetData.categoryTotals),
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',
          'rgba(54, 162, 235, 0.8)',
          'rgba(255, 205, 86, 0.8)',
          'rgba(75, 192, 192, 0.8)',
          'rgba(153, 102, 255, 0.8)',
          'rgba(255, 159, 64, 0.8)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 205, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 159, 64, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  const barChartData = {
    labels: Object.keys(budgetData.stopTotals),
    datasets: [
      {
        label: 'Cost by Stop',
        data: Object.values(budgetData.stopTotals),
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  const pieChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Spending by Category',
      },
    },
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Spending by Destination',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Cost ($)'
        }
      }
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Loading budget details...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          {trip?.name} - Budget & Cost Breakdown
        </Typography>
        <Button 
          variant="outlined" 
          onClick={() => navigate(`/itinerary-builder/${tripId}`)}
        >
          Edit Itinerary
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary">
              Total Budget
            </Typography>
            <Typography variant="h4" color="primary">
              ${budgetData.totalBudget.toFixed(2)}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary">
              Total Spent
            </Typography>
            <Typography variant="h4" color="secondary">
              ${budgetData.totalSpent.toFixed(2)}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="h6" color="textSecondary">
              Remaining
            </Typography>
            <Typography 
              variant="h4" 
              color={budgetData.remainingBudget >= 0 ? "success.main" : "error.main"}
            >
              ${budgetData.remainingBudget.toFixed(2)}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Pie data={pieChartData} options={pieChartOptions} />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <Bar data={barChartData} options={barChartOptions} />
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Budget Summary by Category
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Category</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell align="right">Percentage</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(budgetData.categoryTotals).map(([category, amount]) => (
                <TableRow key={category}>
                  <TableCell component="th" scope="row">
                    <Chip label={category} size="small" color="primary" />
                  </TableCell>
                  <TableCell align="right">${amount.toFixed(2)}</TableCell>
                  <TableCell align="right">
                    {((amount / budgetData.totalSpent) * 100).toFixed(1)}%
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell component="th" scope="row">
                  <Chip label="Total" size="small" color="secondary" />
                </TableCell>
                <TableCell align="right">${budgetData.totalSpent.toFixed(2)}</TableCell>
                <TableCell align="right">100%</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Budget Summary by Stop
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Stop</TableCell>
                <TableCell align="right">Amount</TableCell>
                <TableCell align="right">Percentage</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Object.entries(budgetData.stopTotals).map(([stop, amount]) => (
                <TableRow key={stop}>
                  <TableCell component="th" scope="row">
                    {stop}
                  </TableCell>
                  <TableCell align="right">${amount.toFixed(2)}</TableCell>
                  <TableCell align="right">
                    {((amount / budgetData.totalSpent) * 100).toFixed(1)}%
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell component="th" scope="row">
                  Total
                </TableCell>
                <TableCell align="right">${budgetData.totalSpent.toFixed(2)}</TableCell>
                <TableCell align="right">100%</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
};

export default BudgetView;