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
  Chip
} from '@mui/material';
import { searchCities } from '../services/cityService';

const CitySearch = ({ onSelectCity, placeholder = "Search for a city..." }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const search = async () => {
      if (query.trim().length > 2) {
        setLoading(true);
        try {
          const searchResults = await searchCities(query);
          setResults(searchResults);
          setShowResults(true);
        } catch (error) {
          console.error('Error searching cities:', error);
          setResults([]);
        } finally {
          setLoading(false);
        }
      } else {
        setResults([]);
        setShowResults(false);
      }
    };

    const debounceTimer = setTimeout(search, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  const handleSelectCity = (city) => {
    onSelectCity(city);
    setQuery('');
    setShowResults(false);
  };

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <TextField
        fullWidth
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        variant="outlined"
        onFocus={() => query && setShowResults(true)}
      />
      
      {showResults && (
        <Paper 
          elevation={3} 
          sx={{ 
            position: 'absolute', 
            top: '100%', 
            left: 0, 
            right: 0, 
            zIndex: 1000,
            maxHeight: 300,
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
                No cities found
              </Typography>
            </Box>
          ) : (
            <List>
              {results.map((city) => (
                <ListItem 
                  button 
                  key={city.id} 
                  onClick={() => handleSelectCity(city)}
                  sx={{ '&:hover': { backgroundColor: 'action.hover' } }}
                >
                  <ListItemText 
                    primary={city.name}
                    secondary={`${city.country}`}
                  />
                  <ListItemSecondaryAction>
                    <Chip 
                      label={`Popularity: ${city.popularity}`} 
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

export default CitySearch;