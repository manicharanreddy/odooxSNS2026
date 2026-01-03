// Mock city search service for demonstration
// In a real application, this would connect to a real API like GeoDB Cities API or similar

const mockCities = [
  { id: 1, name: 'Paris', country: 'France', countryCode: 'FR', population: 2161000, popularity: 95 },
  { id: 2, name: 'London', country: 'United Kingdom', countryCode: 'GB', population: 9648000, popularity: 98 },
  { id: 3, name: 'New York', country: 'United States', countryCode: 'US', population: 8336817, popularity: 97 },
  { id: 4, name: 'Tokyo', country: 'Japan', countryCode: 'JP', population: 13929286, popularity: 96 },
  { id: 5, name: 'Sydney', country: 'Australia', countryCode: 'AU', population: 5312163, popularity: 85 },
  { id: 6, name: 'Rome', country: 'Italy', countryCode: 'IT', population: 2873494, popularity: 90 },
  { id: 7, name: 'Barcelona', country: 'Spain', countryCode: 'ES', population: 1620343, popularity: 88 },
  { id: 8, name: 'Dubai', country: 'UAE', countryCode: 'AE', population: 3331420, popularity: 82 },
  { id: 9, name: 'Singapore', country: 'Singapore', countryCode: 'SG', population: 5850342, popularity: 87 },
  { id: 10, name: 'Bangkok', country: 'Thailand', countryCode: 'TH', population: 10722815, popularity: 89 },
  { id: 11, name: 'Bali', country: 'Indonesia', countryCode: 'ID', population: 4314111, popularity: 84 },
  { id: 12, name: 'Bucharest', country: 'Romania', countryCode: 'RO', population: 1883425, popularity: 75 },
  { id: 13, name: 'Budapest', country: 'Hungary', countryCode: 'HU', population: 1717948, popularity: 80 },
  { id: 14, name: 'Prague', country: 'Czech Republic', countryCode: 'CZ', population: 1301132, popularity: 83 },
  { id: 15, name: 'Vienna', country: 'Austria', countryCode: 'AT', population: 1911728, popularity: 81 }
];

export const searchCities = async (query) => {
  if (!query) {
    return [];
  }
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const lowerQuery = query.toLowerCase();
  
  return mockCities.filter(city => 
    city.name.toLowerCase().includes(lowerQuery) || 
    city.country.toLowerCase().includes(lowerQuery)
  );
};

export const getCityById = async (id) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 200));
  
  return mockCities.find(city => city.id === parseInt(id));
};

export const getPopularCities = async () => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 200));
  
  return mockCities.sort((a, b) => b.popularity - a.popularity).slice(0, 5);
};