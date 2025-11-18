import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, MapPin, Users, Phone, AlertTriangle, Clock, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getCurrentLocationWithDetails, DetailedLocation, generateLocationShareMessage } from '../utils/locationService';

interface EmergencySOSProps {
  onBack: () => void;
}

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  selected: boolean;
}

const EmergencySOS: React.FC<EmergencySOSProps> = ({ onBack }) => {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [location, setLocation] = useState<DetailedLocation | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([
    { id: '1', name: 'Mom', phone: '+1234567890', relationship: 'Mother', selected: true },
    { id: '2', name: 'Dad', phone: '+1234567891', relationship: 'Father', selected: true },
    { id: '3', name: 'Sister', phone: '+1234567892', relationship: 'Sister', selected: false },
    { id: '4', name: 'Emergency Contact', phone: '+1234567893', relationship: 'Friend', selected: true },
  ]);

  // Get current location
  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      const detectedLocation = await getCurrentLocationWithDetails();
      setLocation(detectedLocation);
      setLocationLoading(false);
    } catch (error) {
      console.error('Error getting location:', error);
      setLocationLoading(false);
    }
  };

  const triggerSOS = useCallback(() => {
    setCountdown(null);
    setIsSOSActive(true);
    
    // Simulate sending SOS
    const selectedContacts = emergencyContacts.filter(contact => contact.selected);
    
    // Generate location message
    const locationMessage = location 
      ? generateLocationShareMessage(location, '🚨 EMERGENCY SOS ALERT!')
      : 'Emergency SOS Alert - Location unavailable';
    
    // Send SMS to contacts
    selectedContacts.forEach(contact => {
      console.log(`Sending SOS SMS to ${contact.name} (${contact.phone})`);
      console.log(locationMessage);
    });
    
    // Show confirmation
    setTimeout(() => {
      const addressText = location?.address.formattedAddress || 'Location unavailable';
      alert(`SOS Alert Sent!\n\n📍 Location: ${addressText}\n👥 Notified: ${selectedContacts.map(c => c.name).join(', ')}\n🚨 Emergency services have been contacted`);
      setIsSOSActive(false);
    }, 2000);
  }, [emergencyContacts, location]);

  // Countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown !== null && countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else if (countdown === 0) {
      triggerSOS();
    }
    return () => clearTimeout(timer);
  }, [countdown, triggerSOS]);

  const startSOSCountdown = () => {
    setCountdown(5);
  };

  const cancelSOS = () => {
    setCountdown(null);
  };

  const callPolice = () => {
    window.open('tel:911', '_self');
  };

  const toggleContactSelection = (contactId: string) => {
    setEmergencyContacts(prev =>
      prev.map(contact =>
        contact.id === contactId
          ? { ...contact, selected: !contact.selected }
          : contact
      )
    );
  };

  const shareLocationWithContacts = () => {
    if (!location) return;
    
    const message = generateLocationShareMessage(location, '� Emergency Location Share');
    
    if (navigator.share) {
      navigator.share({
        title: 'Emergency Location',
        text: message,
      }).then(() => {
        alert('Location shared successfully!');
      }).catch((error) => {
        console.error('Share failed:', error);
        // Fallback to clipboard
        navigator.clipboard.writeText(message).then(() => {
          alert('Location copied to clipboard!');
        });
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(message).then(() => {
        alert('Location copied to clipboard!');
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100">
      {/* Header */}
      <div className="bg-red-600 text-white p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 hover:bg-red-700 p-2 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <h1 className="text-xl font-bold flex items-center">
            <AlertTriangle className="w-6 h-6 mr-2" />
            Emergency SOS
          </h1>
          <div className="w-20"></div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Main SOS Button */}
        <div className="text-center space-y-4">
          <AnimatePresence>
            {countdown !== null ? (
              <motion.div
                key="countdown"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="space-y-4"
              >
                <div className="w-48 h-48 mx-auto bg-red-600 rounded-full flex items-center justify-center text-white relative overflow-hidden">
                  <motion.div
                    className="absolute inset-0 bg-red-400"
                    initial={{ scale: 0 }}
                    animate={{ scale: countdown === 0 ? 3 : 1 }}
                    transition={{ duration: 0.5 }}
                  />
                  <div className="relative z-10 text-center">
                    <Clock className="w-12 h-12 mx-auto mb-2" />
                    <div className="text-4xl font-bold">{countdown}</div>
                    <div className="text-sm">Sending SOS...</div>
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={cancelSOS}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-8 py-3 rounded-full font-semibold transition-colors"
                >
                  Cancel SOS
                </motion.button>
              </motion.div>
            ) : isSOSActive ? (
              <motion.div
                key="active"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-4"
              >
                <div className="w-48 h-48 mx-auto bg-green-600 rounded-full flex items-center justify-center text-white">
                  <div className="text-center">
                    <Shield className="w-12 h-12 mx-auto mb-2" />
                    <div className="text-lg font-bold">SOS Sent!</div>
                    <div className="text-sm">Help is on the way</div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="ready"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="space-y-4"
              >
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startSOSCountdown}
                  className="w-48 h-48 mx-auto bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white shadow-2xl transition-colors"
                >
                  <div className="text-center">
                    <AlertTriangle className="w-16 h-16 mx-auto mb-2" />
                    <div className="text-2xl font-bold">SEND SOS</div>
                    <div className="text-sm">Tap to activate</div>
                  </div>
                </motion.button>
                <p className="text-gray-600 text-sm max-w-md mx-auto">
                  Press and hold to send emergency alert to selected contacts and emergency services
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick Call Police */}
        <div className="bg-white rounded-xl p-4 shadow-lg">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
            <Phone className="w-5 h-5 mr-2 text-blue-600" />
            Quick Actions
          </h3>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={callPolice}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-lg font-semibold flex items-center justify-center space-x-2 transition-colors"
          >
            <Phone className="w-5 h-5" />
            <span>Call Police (911)</span>
          </motion.button>
        </div>

        {/* Current Location */}
        <div className="bg-white rounded-xl p-4 shadow-lg">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-green-600" />
            Current Location
          </h3>
          {locationLoading ? (
            <div className="flex items-center space-x-2 text-gray-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span>Getting location...</span>
            </div>
          ) : location ? (
            <div className="space-y-3">
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="text-sm text-gray-600 mb-2">Complete Address</div>
                <div className="font-medium text-gray-900">{location.address.formattedAddress}</div>
                
                {/* Detailed address breakdown */}
                <div className="mt-3 space-y-1 text-sm">
                  {location.address.street && (
                    <div className="text-gray-700">
                      <span className="font-medium">Street:</span>{' '}
                      {location.address.houseNumber ? `${location.address.houseNumber} ` : ''}
                      {location.address.street}
                    </div>
                  )}
                  {location.address.neighborhood && (
                    <div className="text-gray-700">
                      <span className="font-medium">Area:</span> {location.address.neighborhood}
                    </div>
                  )}
                  {location.address.city && (
                    <div className="text-gray-700">
                      <span className="font-medium">City:</span> {location.address.city}
                    </div>
                  )}
                  {location.address.state && (
                    <div className="text-gray-700">
                      <span className="font-medium">State:</span> {location.address.state}
                    </div>
                  )}
                  {location.address.postalCode && (
                    <div className="text-gray-700">
                      <span className="font-medium">PIN Code:</span> {location.address.postalCode}
                    </div>
                  )}
                </div>
                
                <div className="text-xs text-gray-500 mt-3 pt-2 border-t border-gray-200">
                  Coordinates: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                  {location.accuracy > 0 && ` (±${Math.round(location.accuracy)}m)`}
                </div>
              </div>
              <div className="flex space-x-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={shareLocationWithContacts}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white p-3 rounded-lg text-sm font-medium transition-colors"
                >
                  Share Location
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={getCurrentLocation}
                  className="flex-1 bg-gray-600 hover:bg-gray-700 text-white p-3 rounded-lg text-sm font-medium transition-colors"
                >
                  Refresh
                </motion.button>
              </div>
            </div>
          ) : (
            <div className="text-red-600">Unable to get location</div>
          )}
        </div>

        {/* Emergency Contacts */}
        <div className="bg-white rounded-xl p-4 shadow-lg">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
            <Users className="w-5 h-5 mr-2 text-purple-600" />
            Emergency Contacts
          </h3>
          <div className="space-y-2">
            {emergencyContacts.map((contact) => (
              <motion.div
                key={contact.id}
                whileHover={{ scale: 1.01 }}
                onClick={() => toggleContactSelection(contact.id)}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                  contact.selected
                    ? 'border-purple-300 bg-purple-50'
                    : 'border-gray-200 bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-800">{contact.name}</div>
                    <div className="text-sm text-gray-600">{contact.relationship}</div>
                    <div className="text-sm text-gray-500">{contact.phone}</div>
                  </div>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    contact.selected
                      ? 'border-purple-600 bg-purple-600'
                      : 'border-gray-300'
                  }`}>
                    {contact.selected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-3 h-3 bg-white rounded-full"
                      />
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-3 text-sm text-gray-500">
            Selected contacts will receive SOS alerts with your location
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencySOS;