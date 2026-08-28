/**
 * CampusLoop Location & Proximity Service
 * Provides campus landmark presets, Haversine distance calculation, and helper matching.
 */

// Well-defined campus landmarks with GPS coordinates
const CAMPUS_LOCATIONS = [
  {
    id: 'north_canteen',
    name: 'North Canteen & Food Court',
    landmark: 'Behind Science Block',
    coordinates: { latitude: 12.9716, longitude: 77.5946 }
  },
  {
    id: 'central_library',
    name: 'Central Library & Xerox Center',
    landmark: 'Academic Plaza Ground Floor',
    coordinates: { latitude: 12.9720, longitude: 77.5950 }
  },
  {
    id: 'main_gate',
    name: 'Main Campus Gate (Parcel Hub)',
    landmark: 'Security Checkpoint & Courier Desk',
    coordinates: { latitude: 12.9705, longitude: 77.5930 }
  },
  {
    id: 'tech_park',
    name: 'Engineering & IT Block',
    landmark: 'Lab Complex 3rd Floor',
    coordinates: { latitude: 12.9725, longitude: 77.5960 }
  },
  {
    id: 'stationery_store',
    name: 'Student Stationery & Bookstore',
    landmark: 'Student Union Building Room 102',
    coordinates: { latitude: 12.9712, longitude: 77.5940 }
  },
  {
    id: 'boys_hostel',
    name: 'Boys Hostel Complex (Blocks A-D)',
    landmark: 'Near Sports Pavilion',
    coordinates: { latitude: 12.9730, longitude: 77.5970 }
  },
  {
    id: 'girls_hostel',
    name: 'Girls Hostel Complex (Blocks E-G)',
    landmark: 'East Gate Area',
    coordinates: { latitude: 12.9700, longitude: 77.5920 }
  },
  {
    id: 'nescafe',
    name: 'Nescafe Corner & Snack Bar',
    landmark: 'Mechanical Dept Lawn',
    coordinates: { latitude: 12.9718, longitude: 77.5948 }
  },
  {
    id: 'sports_arena',
    name: 'Sports Complex & Gym',
    landmark: 'Indoor Stadium',
    coordinates: { latitude: 12.9735, longitude: 77.5980 }
  },
  {
    id: 'admin_block',
    name: 'Administrative Building',
    landmark: 'Registrar Office Plaza',
    coordinates: { latitude: 12.9710, longitude: 77.5935 }
  }
];

/**
 * Calculate the great-circle distance between two coordinates using the Haversine formula.
 * @param {number} lat1 
 * @param {number} lon1 
 * @param {number} lat2 
 * @param {number} lon2 
 * @returns {number} Distance in meters
 */
function calculateDistanceInMeters(lat1, lon1, lat2, lon2) {
  if (lat1 === lat2 && lon1 === lon2) return 0;

  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Format distance nicely (e.g. "150 m" or "1.2 km")
 * @param {number} meters 
 * @returns {string}
 */
function formatDistance(meters) {
  if (meters < 1000) {
    return `${meters} m`;
  }
  return `${(meters / 1000).toFixed(2)} km`;
}

/**
 * Filter tasks within a specific radius from a given coordinate
 * @param {Array} tasks 
 * @param {number} userLat 
 * @param {number} userLng 
 * @param {number} maxRadiusMeters 
 * @returns {Array} Tasks with attached distanceInMeters and formattedDistance
 */
function filterTasksByRadius(tasks, userLat, userLng, maxRadiusMeters = 2000) {
  return tasks
    .map((task) => {
      const taskDoc = task.toObject ? task.toObject() : task;
      const pickupCoords = taskDoc.pickupLocation?.coordinates;
      let distanceInMeters = 0;

      if (pickupCoords && pickupCoords.latitude && pickupCoords.longitude) {
        distanceInMeters = calculateDistanceInMeters(
          userLat,
          userLng,
          pickupCoords.latitude,
          pickupCoords.longitude
        );
      }

      return {
        ...taskDoc,
        distanceInMeters,
        formattedDistance: formatDistance(distanceInMeters)
      };
    })
    .filter((task) => maxRadiusMeters <= 0 || task.distanceInMeters <= maxRadiusMeters)
    .sort((a, b) => a.distanceInMeters - b.distanceInMeters);
}

module.exports = {
  CAMPUS_LOCATIONS,
  calculateDistanceInMeters,
  formatDistance,
  filterTasksByRadius
};
