import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MapPin, ArrowLeft, Navigation, Map, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { getCurrentLocationWithDetails, DetailedLocation } from '../utils/locationService';

const LocationSelection: React.FC = () => {
  const navigate = useNavigate();
  const { type } = useParams<{ type: 'criminal' | 'civic' }>();
  const [location, setLocation] = useState<DetailedLocation | null>(null);
  const [manualAddress, setManualAddress] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const detectLocation = async () => {
    setIsDetecting(true);
    setError(null);
    
    try {
      const detectedLocation = await getCurrentLocationWithDetails();
      setLocation(detectedLocation);
      setManualAddress(''); // Clear manual input when auto-detect succeeds
      setIsDetecting(false);
    } catch (err) {
      console.error('Error detecting location:', err);
      const errorMessage = err instanceof Error ? err.message : 'Unable to detect location. Please enter manually.';
      setError(errorMessage);
      setIsDetecting(false);
    }
  };

  const handleContinue = () => {
    const finalAddress = location?.address.formattedAddress || manualAddress.trim();
    
    if (!finalAddress) {
      alert('Please provide a location before continuing.');
      return;
    }
    
    // Save complete location data
    const locationData = location || {
      latitude: 0,
      longitude: 0,
      accuracy: 0,
      address: {
        formattedAddress: manualAddress.trim()
      },
      timestamp: new Date()
    };
    
    sessionStorage.setItem('reportLocation', JSON.stringify(locationData));
    navigate(`/report-issue/${type}/category`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4"
    >
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/report-issue')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-2xl font-bold text-gray-800 ml-4">Location</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center mb-4">
            <MapPin className="w-6 h-6 text-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-800">Where is the issue located?</h2>
          </div>

          <div className="space-y-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={detectLocation}
              disabled={isDetecting}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <Navigation className="w-5 h-5 mr-2" />
              {isDetecting ? 'Detecting Location...' : 'Auto-Detect Location'}
            </motion.button>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            {location && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-green-50 border border-green-200 rounded-xl p-4"
              >
                <div className="flex items-start">
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-medium text-green-900 mb-2">Location Detected</h3>
                    <div className="space-y-1 text-sm text-green-800">
                      {location.address.street && (
                        <div><span className="font-medium">Street:</span> {location.address.houseNumber ? `${location.address.houseNumber} ` : ''}{location.address.street}</div>
                      )}
                      {location.address.neighborhood && (
                        <div><span className="font-medium">Area:</span> {location.address.neighborhood}</div>
                      )}
                      {location.address.city && (
                        <div><span className="font-medium">City:</span> {location.address.city}</div>
                      )}
                      {location.address.state && (
                        <div><span className="font-medium">State:</span> {location.address.state}</div>
                      )}
                      {location.address.postalCode && (
                        <div><span className="font-medium">PIN Code:</span> {location.address.postalCode}</div>
                      )}
                      {location.address.country && (
                        <div><span className="font-medium">Country:</span> {location.address.country}</div>
                      )}
                      <div className="text-xs text-green-700 mt-2 pt-2 border-t border-green-200">
                        Coordinates: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                        {location.accuracy > 0 && ` (±${Math.round(location.accuracy)}m)`}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-white px-2 text-gray-500">or</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter Address Manually
              </label>
              <textarea
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder="Enter the full address (street, area, city, pincode, state)..."
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={3}
              />
              <p className="text-xs text-gray-500 mt-1">
                Example: 123 Main Street, Downtown, New York, NY 10001
              </p>
            </div>

            {/* Map placeholder */}
            <div className="bg-gray-100 rounded-xl h-32 flex items-center justify-center border-2 border-dashed border-gray-300">
              <div className="text-center">
                <Map className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Map integration coming soon</p>
              </div>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleContinue}
            disabled={!location && !manualAddress.trim()}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            Continue to Category
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default LocationSelection;
