// Service for sharing itineraries
// In a real application, this would connect to backend endpoints for sharing

export const generateShareableLink = async (tripId) => {
  // In a real app, this would call the backend to generate a shareable link
  // For now, we'll simulate with a mock implementation
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
  
  // Generate a mock shareable link
  const shareToken = Math.random().toString(36).substring(2, 15) + 
                    Math.random().toString(36).substring(2, 15);
  
  return {
    link: `${window.location.origin}/shared/${shareToken}`,
    token: shareToken,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
  };
};

export const getSharedTrip = async (token) => {
  // In a real app, this would fetch the shared trip data from the backend
  // For now, we'll return mock data
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
  
  // This is just mock data - in a real app, this would come from the backend
  return {
    id: 'shared-' + token,
    name: 'Sample Shared Trip',
    startDate: '2023-06-01',
    endDate: '2023-06-10',
    description: 'This is a sample shared trip itinerary',
    stops: [
      {
        id: 1,
        name: 'Paris',
        country: 'France',
        startDate: '2023-06-01',
        endDate: '2023-06-05',
        activities: [
          {
            id: 1,
            name: 'Eiffel Tower Visit',
            category: 'sightseeing',
            description: 'Visit the iconic Eiffel Tower',
            cost: 25.00
          },
          {
            id: 2,
            name: 'Louvre Museum',
            category: 'sightseeing',
            description: 'Explore world-famous art collection',
            cost: 17.00
          }
        ]
      },
      {
        id: 2,
        name: 'Lyon',
        country: 'France',
        startDate: '2023-06-06',
        endDate: '2023-06-10',
        activities: [
          {
            id: 3,
            name: 'Historic Old Town',
            category: 'sightseeing',
            description: 'Walk through the historic streets',
            cost: 0.00
          }
        ]
      }
    ]
  };
};