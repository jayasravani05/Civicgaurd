/**
 * Location Service
 * Provides comprehensive location detection with reverse geocoding
 * to get detailed address including street, city, pincode, etc.
 */

export interface DetailedLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  address: {
    street?: string;
    houseNumber?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    formattedAddress: string;
  };
  timestamp: Date;
}

export interface GeolocationError {
  code: number;
  message: string;
}

/**
 * Get current location with high accuracy and reverse geocode to get full address
 */
export const getCurrentLocationWithDetails = async (): Promise<DetailedLocation> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({
        code: 0,
        message: 'Geolocation is not supported by this browser'
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        
        try {
          // Get detailed address using reverse geocoding
          const address = await reverseGeocode(latitude, longitude);
          
          resolve({
            latitude,
            longitude,
            accuracy: accuracy || 0,
            address,
            timestamp: new Date()
          });
        } catch {
          // If reverse geocoding fails, still return coordinates
          resolve({
            latitude,
            longitude,
            accuracy: accuracy || 0,
            address: {
              formattedAddress: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
            },
            timestamp: new Date()
          });
        }
      },
      (error) => {
        reject({
          code: error.code,
          message: getGeolocationErrorMessage(error.code)
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      }
    );
  });
};

/**
 * Reverse geocode coordinates to get detailed address
 * Uses multiple free geocoding APIs with fallback
 */
const reverseGeocode = async (lat: number, lng: number) => {
  // Try Nominatim (OpenStreetMap) first - Free and no API key required
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'CivicGuard-App'
        }
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      return parseNominatimResponse(data);
    }
  } catch {
    console.error('Nominatim geocoding failed');
  }

  // Fallback to BigDataCloud - Free tier available
  try {
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
    );
    
    if (response.ok) {
      const data = await response.json();
      return parseBigDataCloudResponse(data);
    }
  } catch {
    console.error('BigDataCloud geocoding failed');
  }

  // If all APIs fail, return coordinates only
  return {
    formattedAddress: `${lat.toFixed(6)}, ${lng.toFixed(6)}`
  };
};

/**
 * Parse Nominatim API response
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parseNominatimResponse = (data: any) => {
  const address = data.address || {};
  
  return {
    street: address.road || address.street,
    houseNumber: address.house_number,
    neighborhood: address.neighbourhood || address.suburb,
    city: address.city || address.town || address.village || address.municipality,
    state: address.state,
    country: address.country,
    postalCode: address.postcode,
    formattedAddress: data.display_name || formatAddress({
      street: address.road || address.street,
      houseNumber: address.house_number,
      city: address.city || address.town || address.village,
      state: address.state,
      postalCode: address.postcode,
      country: address.country
    })
  };
};

/**
 * Parse BigDataCloud API response
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const parseBigDataCloudResponse = (data: any) => {
  return {
    street: data.localityInfo?.administrative?.[0]?.name,
    neighborhood: data.locality,
    city: data.city,
    state: data.principalSubdivision,
    country: data.countryName,
    postalCode: data.postcode,
    formattedAddress: formatAddress({
      street: data.localityInfo?.administrative?.[0]?.name,
      city: data.city,
      state: data.principalSubdivision,
      postalCode: data.postcode,
      country: data.countryName
    })
  };
};

/**
 * Format address components into a readable string
 */
const formatAddress = (components: {
  houseNumber?: string;
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}) => {
  const parts = [];
  
  if (components.houseNumber && components.street) {
    parts.push(`${components.houseNumber} ${components.street}`);
  } else if (components.street) {
    parts.push(components.street);
  }
  
  if (components.city) parts.push(components.city);
  if (components.state) parts.push(components.state);
  if (components.postalCode) parts.push(components.postalCode);
  if (components.country) parts.push(components.country);
  
  return parts.filter(Boolean).join(', ');
};

/**
 * Get user-friendly error message
 */
const getGeolocationErrorMessage = (code: number): string => {
  switch (code) {
    case 1:
      return 'Location access denied. Please enable location permissions.';
    case 2:
      return 'Location information unavailable.';
    case 3:
      return 'Location request timed out.';
    default:
      return 'An unknown error occurred while getting location.';
  }
};

/**
 * Watch position with continuous updates
 */
export const watchLocation = (
  onLocationUpdate: (location: DetailedLocation) => void,
  onError: (error: GeolocationError) => void
): number | null => {
  if (!navigator.geolocation) {
    onError({
      code: 0,
      message: 'Geolocation is not supported by this browser'
    });
    return null;
  }

  return navigator.geolocation.watchPosition(
    async (position) => {
      const { latitude, longitude, accuracy } = position.coords;
      
      try {
        const address = await reverseGeocode(latitude, longitude);
        
        onLocationUpdate({
          latitude,
          longitude,
          accuracy: accuracy || 0,
          address,
          timestamp: new Date()
        });
      } catch {
        onLocationUpdate({
          latitude,
          longitude,
          accuracy: accuracy || 0,
          address: {
            formattedAddress: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
          },
          timestamp: new Date()
        });
      }
    },
    (error) => {
      onError({
        code: error.code,
        message: getGeolocationErrorMessage(error.code)
      });
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 30000
    }
  );
};

/**
 * Stop watching location
 */
export const stopWatchingLocation = (watchId: number) => {
  navigator.geolocation.clearWatch(watchId);
};

/**
 * Get distance between two coordinates in meters
 */
export const getDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

/**
 * Generate Google Maps URL for coordinates
 */
export const getGoogleMapsUrl = (lat: number, lng: number): string => {
  return `https://www.google.com/maps?q=${lat},${lng}`;
};

/**
 * Generate shareable location message
 */
export const generateLocationShareMessage = (location: DetailedLocation, context?: string): string => {
  const mapsUrl = getGoogleMapsUrl(location.latitude, location.longitude);
  
  let message = context ? `${context}\n\n` : '📍 Location Share\n\n';
  message += `Address: ${location.address.formattedAddress}\n`;
  message += `Time: ${location.timestamp.toLocaleString()}\n`;
  message += `Coordinates: ${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}\n`;
  if (location.accuracy > 0) {
    message += `Accuracy: ±${Math.round(location.accuracy)}m\n`;
  }
  message += `\nView on map: ${mapsUrl}`;
  
  return message;
};
