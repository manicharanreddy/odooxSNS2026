// Mock activity search service for demonstration
// In a real application, this would connect to a real API

const mockActivities = [
  { id: 1, name: 'Eiffel Tower Visit', category: 'sightseeing', description: 'Visit the iconic Eiffel Tower', cost: 25.00, city: 'Paris' },
  { id: 2, name: 'Louvre Museum', category: 'sightseeing', description: 'Explore world-famous art collection', cost: 17.00, city: 'Paris' },
  { id: 3, name: 'Seine River Cruise', category: 'sightseeing', description: 'Scenic boat tour along the Seine', cost: 15.00, city: 'Paris' },
  { id: 4, name: 'Buckingham Palace', category: 'sightseeing', description: 'See the Queen\'s official residence', cost: 32.00, city: 'London' },
  { id: 5, name: 'British Museum', category: 'sightseeing', description: 'Free museum with world artifacts', cost: 0.00, city: 'London' },
  { id: 6, name: 'Tower of London', category: 'sightseeing', description: 'Historic castle and fortress', cost: 28.00, city: 'London' },
  { id: 7, name: 'Central Park', category: 'sightseeing', description: 'Relaxing green space in Manhattan', cost: 0.00, city: 'New York' },
  { id: 8, name: 'Statue of Liberty', category: 'sightseeing', description: 'Iconic symbol of freedom', cost: 21.50, city: 'New York' },
  { id: 9, name: 'Times Square', category: 'sightseeing', description: 'Famous commercial intersection', cost: 0.00, city: 'New York' },
  { id: 10, name: 'Shibuya Crossing', category: 'sightseeing', description: 'Busiest pedestrian crossing', cost: 0.00, city: 'Tokyo' },
  { id: 11, name: 'Senso-ji Temple', category: 'sightseeing', description: 'Ancient Buddhist temple', cost: 0.00, city: 'Tokyo' },
  { id: 12, name: 'Tokyo Skytree', category: 'sightseeing', description: 'Tallest tower in Japan', cost: 21.00, city: 'Tokyo' },
  { id: 13, name: 'Sydney Opera House', category: 'sightseeing', description: 'Iconic performing arts venue', cost: 42.00, city: 'Sydney' },
  { id: 14, name: 'Bondi Beach', category: 'sightseeing', description: 'Famous beach and surfing spot', cost: 0.00, city: 'Sydney' },
  { id: 15, name: 'Blue Mountains', category: 'adventure', description: 'Scenic mountain range day trip', cost: 120.00, city: 'Sydney' },
  { id: 16, name: 'Colosseum', category: 'sightseeing', description: 'Ancient Roman amphitheater', cost: 18.00, city: 'Rome' },
  { id: 17, name: 'Vatican City', category: 'sightseeing', description: 'Sovereign city-state within Rome', cost: 23.00, city: 'Rome' },
  { id: 18, name: 'Pantheon', category: 'sightseeing', description: 'Ancient Roman temple', cost: 0.00, city: 'Rome' },
  { id: 19, name: 'Sagrada Familia', category: 'sightseeing', description: 'Famous basilica by Gaudí', cost: 26.00, city: 'Barcelona' },
  { id: 20, name: 'Park Güell', category: 'sightseeing', description: 'Colorful public park with mosaics', cost: 10.00, city: 'Barcelona' },
  { id: 21, name: 'Gothic Quarter', category: 'sightseeing', description: 'Historic neighborhood in Barcelona', cost: 0.00, city: 'Barcelona' },
  { id: 22, name: 'Burj Khalifa', category: 'sightseeing', description: 'World\'s tallest building', cost: 35.00, city: 'Dubai' },
  { id: 23, name: 'Dubai Mall', category: 'shopping', description: 'Largest mall in the world', cost: 0.00, city: 'Dubai' },
  { id: 24, name: 'Desert Safari', category: 'adventure', description: '4x4 dune bashing and BBQ', cost: 65.00, city: 'Dubai' },
  { id: 25, name: 'Gardens by the Bay', category: 'sightseeing', description: 'Nature park with Supertree Grove', cost: 28.00, city: 'Singapore' },
  { id: 26, name: 'Marina Bay Sands', category: 'sightseeing', description: 'Iconic hotel with infinity pool', cost: 23.00, city: 'Singapore' },
  { id: 27, name: 'Sentosa Island', category: 'adventure', description: 'Resort island with Universal Studios', cost: 74.00, city: 'Singapore' },
  { id: 28, name: 'Grand Palace', category: 'sightseeing', description: 'Historic complex of buildings', cost: 50.00, city: 'Bangkok' },
  { id: 29, name: 'Floating Market', category: 'food', description: 'Traditional Thai market on water', cost: 15.00, city: 'Bangkok' },
  { id: 30, name: 'Wat Pho Temple', category: 'sightseeing', description: 'Home of the Reclining Buddha', cost: 100.00, city: 'Bangkok' },
  { id: 31, name: 'Tanah Lot Temple', category: 'sightseeing', description: 'Sea temple in Bali', cost: 5.00, city: 'Bali' },
  { id: 32, name: 'Ubud Monkey Forest', category: 'sightseeing', description: 'Sacred forest sanctuary', cost: 5.00, city: 'Bali' },
  { id: 33, name: 'Rice Terraces', category: 'sightseeing', description: 'Scenic terraced rice fields', cost: 0.00, city: 'Bali' },
  { id: 34, name: 'Bucharest Old Town', category: 'sightseeing', description: 'Historic center with nightlife', cost: 0.00, city: 'Bucharest' },
  { id: 35, name: 'Village Museum', category: 'sightseeing', description: 'Open-air museum of traditional life', cost: 4.00, city: 'Bucharest' },
  { id: 36, name: 'Palace of Parliament', category: 'sightseeing', description: 'Huge governmental building', cost: 8.00, city: 'Bucharest' },
  { id: 37, name: 'Buda Castle', category: 'sightseeing', description: 'Historic castle district', cost: 15.00, city: 'Budapest' },
  { id: 38, name: 'Thermal Baths', category: 'sightseeing', description: 'Famous thermal bath complex', cost: 20.00, city: 'Budapest' },
  { id: 39, name: 'Danube Promenade', category: 'sightseeing', description: 'Beautiful riverside walk', cost: 0.00, city: 'Budapest' },
  { id: 40, name: 'Old Town Square', category: 'sightseeing', description: 'Historic center with Astronomical Clock', cost: 0.00, city: 'Prague' }
];

export const searchActivities = async (query, city = null, category = null) => {
  if (!query && !city && !category) {
    return [];
  }
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  let filteredActivities = [...mockActivities];
  
  if (query) {
    const lowerQuery = query.toLowerCase();
    filteredActivities = filteredActivities.filter(activity => 
      activity.name.toLowerCase().includes(lowerQuery) || 
      activity.description.toLowerCase().includes(lowerQuery) ||
      activity.category.toLowerCase().includes(lowerQuery)
    );
  }
  
  if (city) {
    filteredActivities = filteredActivities.filter(activity => 
      activity.city.toLowerCase().includes(city.toLowerCase())
    );
  }
  
  if (category) {
    filteredActivities = filteredActivities.filter(activity => 
      activity.category.toLowerCase() === category.toLowerCase()
    );
  }
  
  return filteredActivities;
};

export const getActivitiesByCategory = async (category) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 200));
  
  return mockActivities.filter(activity => 
    activity.category.toLowerCase() === category.toLowerCase()
  );
};

export const getPopularActivities = async (city) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 200));
  
  let cityActivities = mockActivities;
  if (city) {
    cityActivities = mockActivities.filter(activity => 
      activity.city.toLowerCase() === city.toLowerCase()
    );
  }
  
  return cityActivities.sort((a, b) => b.cost - a.cost).slice(0, 5);
};