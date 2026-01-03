import React, { useState, useEffect } from 'react';
import { 
  TextField, 
  Paper, 
  List, 
  ListItem, 
  ListItemText, 
  ListItemSecondaryAction,
  Typography,
  Box,
  CircularProgress,
  Chip,
  Button,
  Grid,
  Tabs,
  Tab
} from '@mui/material';
import { searchActivities, getActivitiesByCategory } from '../services/activityService';

const ActivitySearch = ({ onSelectActivity, stopCity, placeholder = "Search for activities..." }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  
  const categories = ['all', 'sightseeing', 'food', 'adventure', 'shopping'];

  useEffect(() => {
    const search = async () => {
      setLoading(true);
      try {
        let searchResults = [];
        
        if (activeTab === 0) {
          // All activities
          searchResults = await searchActivities(query, stopCity);
        } else {
          // Specific category
          const category = categories[activeTab];
          if (query.trim()) {
            searchResults = await searchActivities(query, stopCity, category);
          } else {
            searchResults = await getActivitiesByCategory(category);
          }
        }
        
        setResults(searchResults);
      } catch (error) {
        console.error('Error searching activities:', error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    if (query.trim().length > 2 || activeTab > 0) {
      const debounceTimer = setTimeout(search, 300);
      return () => clearTimeout(debounceTimer);
    } else {
      setResults([]);
      setLoading(false);
    }
  }, [query, activeTab, stopCity]);

  const handleSelectActivity = (activity) => {
    onSelectActivity(activity);
    setQuery('');
    setShowResults(false);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setQuery('');
  };

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs 
          value={activeTab} 
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons="auto"
        >
          {categories.map((category, index) => (
            <Tab 
              key={index} 
              label={category.charAt(0).toUpperCase() + category.slice(1)} 
            />
          ))}
        </Tabs>
      </Box>
      
      <TextField
        fullWidth
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        variant="outlined"
        onFocus={() => (query || activeTab > 0) && setShowResults(true)}
      />
      
      {activeTab > 0 && (
        <Paper 
          elevation={3} 
          sx={{ 
            position: 'absolute', 
            top: '100%', 
            left: 0, 
            right: 0, 
            zIndex: 1000,
            maxHeight: 400,
            overflow: 'auto'
          }}
        >
          {loading ? (
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress size={24} />
            </Box>
          ) : results.length === 0 ? (
            <Box sx={{ p: 2 }}>
              <Typography variant="body2" color="textSecondary">
                No activities found
              </Typography>
            </Box>
          ) : (
            <List>
              {results.map((activity) => (
                <ListItem 
                  button 
                  key={activity.id} 
                  onClick={() => handleSelectActivity(activity)}
                  sx={{ '&:hover': { backgroundColor: 'action.hover' } }}
                >
                  <ListItemText 
                    primary={activity.name}
                    secondary={
                      <React.Fragment>
                        <Typography component="span" variant="body2" color="textPrimary">
                          {activity.description}
                        </Typography>
                        <br />
                        <Typography component="span" variant="caption" color="textSecondary">
                          Category: {activity.category}
                        </Typography>
                      </React.Fragment>
                    }
                  />
                  <ListItemSecondaryAction>
                    <Chip 
                      label={`$${activity.cost}`} 
                      size="small" 
                      color="primary" 
                      variant="outlined" 
                    />
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
        </Paper>
      )}
      
      {activeTab === 0 && query && (
        <Paper 
          elevation={3} 
          sx={{ 
            position: 'absolute', 
            top: '100%', 
            left: 0, 
            right: 0, 
            zIndex: 1000,
            maxHeight: 400,
            overflow: 'auto'
          }}
        >
          {loading ? (
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress size={24} />
            </Box>
          ) : results.length === 0 ? (
            <Box sx={{ p: 2 }}>
              <Typography variant="body2" color="textSecondary">
                No activities found
              </Typography>
            </Box>
          ) : (
            <List>
              {results.map((activity) => (
                <ListItem 
                  button 
                  key={activity.id} 
                  onClick={() => handleSelectActivity(activity)}
                  sx={{ '&:hover': { backgroundColor: 'action.hover' } }}
                >
                  <ListItemText 
                    primary={activity.name}
                    secondary={
                      <React.Fragment>
                        <Typography component="span" variant="body2" color="textPrimary">
                          {activity.description}
                        </Typography>
                        <br />
                        <Typography component="span" variant="caption" color="textSecondary">
                          Category: {activity.category} | City: {activity.city}
                        </Typography>
                      </React.Fragment>
                    }
                  />
                  <ListItemSecondaryAction>
                    <Chip 
                      label={`$${activity.cost}`} 
                      size="small" 
                      color="primary" 
                      variant="outlined" 
                    />
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}
        </Paper>
      )}
    </Box>
  );
};

export default ActivitySearch;