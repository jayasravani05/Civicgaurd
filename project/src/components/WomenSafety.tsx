import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Phone, Book, Shield, Navigation, AlertCircle, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getCurrentLocationWithDetails, DetailedLocation, generateLocationShareMessage } from '../utils/locationService';

interface WomenSafetyProps {
  onBack: () => void;
}

interface SafetyTip {
  id: string;
  title: string;
  content: string;
  category: 'general' | 'walking' | 'transport' | 'emergency';
}

const WomenSafety: React.FC<WomenSafetyProps> = ({ onBack }) => {
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [location, setLocation] = useState<DetailedLocation | null>(null);
  const [isLocationSharing, setIsLocationSharing] = useState(false);
  const [fakeCallActive, setFakeCallActive] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  const safetyTips: SafetyTip[] = [
    {
      id: '1',
      title: 'Trust Your Instincts',
      content: 'If something feels wrong, trust your gut feeling. Remove yourself from the situation immediately.',
      category: 'general'
    },
    {
      id: '2',
      title: 'Stay Alert in Public',
      content: 'Avoid using headphones or being distracted by your phone in unfamiliar areas.',
      category: 'walking'
    },
    {
      id: '3',
      title: 'Share Your Location',
      content: 'Always let someone know where you are going and when you expect to arrive.',
      category: 'general'
    },
    {
      id: '4',
      title: 'Use Ride-Share Safely',
      content: 'Check the license plate, driver photo, and car model before getting in.',
      category: 'transport'
    },
    {
      id: '5',
      title: 'Emergency Contacts',
      content: 'Keep emergency numbers saved and easily accessible on your phone.',
      category: 'emergency'
    },
    {
      id: '6',
      title: 'Well-lit Paths',
      content: 'Stick to well-lit, busy areas when walking alone, especially at night.',
      category: 'walking'
    }
  ];

  const emergencyHelplines = [
    { name: "Women's Helpline", number: "1091", description: "24/7 Women in Distress" },
    { name: "Police", number: "100", description: "Emergency Police" },
    { name: "Domestic Violence", number: "181", description: "Women Helpline" },
    { name: "Childline", number: "1098", description: "Child Helpline" }
  ];

  // Get current location
  const getCurrentLocation = async () => {
    try {
      const detectedLocation = await getCurrentLocationWithDetails();
      setLocation(detectedLocation);
    } catch (error) {
      console.error('Error getting location:', error);
      setLocation(null);
    }
  };

  // Initialize location on component mount
  useEffect(() => {
    getCurrentLocation();
  }, []);

  // Fake call timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (fakeCallActive) {
      timer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [fakeCallActive]);

  const shareLocationWithContacts = () => {
    if (!location) {
      getCurrentLocation();
      return;
    }

    setIsLocationSharing(true);
    const message = generateLocationShareMessage(location, '📍 I\'m sharing my live location for safety');

    if (navigator.share) {
      navigator.share({
        title: 'Live Location Share',
        text: message,
      }).then(() => {
        alert('Location shared successfully!');
        setIsLocationSharing(false);
      }).catch(() => {
        // Fallback to clipboard
        navigator.clipboard.writeText(message).then(() => {
          alert('Location copied to clipboard!');
          setIsLocationSharing(false);
        });
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(message).then(() => {
        alert('Location copied to clipboard!');
        setIsLocationSharing(false);
      });
    }
  };

  const startFakeCall = () => {
    setFakeCallActive(true);
    setCallDuration(0);
    setActiveFeature('fake-call');
  };

  const endFakeCall = () => {
    setFakeCallActive(false);
    setCallDuration(0);
    setActiveFeature(null);
  };

  const makeQuickCall = () => {
    const emergencyNumber = '911';
    window.open(`tel:${emergencyNumber}`, '_self');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderMainFeatures = () => (
    <div className="space-y-4">
      {/* Send Location */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
      >
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
            <MapPin className="w-6 h-6 text-green-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">Send Location</h3>
            <p className="text-sm text-gray-600">Share live GPS with trusted contacts</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={shareLocationWithContacts}
          disabled={isLocationSharing}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white p-3 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
        >
          {isLocationSharing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Sharing...</span>
            </>
          ) : (
            <>
              <Navigation className="w-4 h-4" />
              <span>Share My Location</span>
            </>
          )}
        </motion.button>
        {location && (
          <div className="mt-3 text-xs text-gray-500 bg-gray-50 p-2 rounded">
            <div className="font-medium">Current Location:</div>
            <div>{location.address.formattedAddress}</div>
            {location.address.postalCode && (
              <div className="mt-1">PIN: {location.address.postalCode}</div>
            )}
          </div>
        )}
      </motion.div>

      {/* Fake Call / Quick Call */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
      >
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
            <Phone className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">Emergency Calls</h3>
            <p className="text-sm text-gray-600">Fake call or direct emergency call</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={startFakeCall}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg font-medium transition-colors"
          >
            Fake Call
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={makeQuickCall}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white p-3 rounded-lg font-medium transition-colors"
          >
            Call 911
          </motion.button>
        </div>
      </motion.div>

      {/* Safety Tips */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="bg-white rounded-xl p-6 shadow-lg border border-gray-200"
      >
        <div className="flex items-center mb-4">
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
            <Book className="w-6 h-6 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">Safety Tips</h3>
            <p className="text-sm text-gray-600">Guide with safety instructions & helplines</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveFeature('safety-tips')}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
        >
          <Book className="w-4 h-4" />
          <span>View Safety Guide</span>
        </motion.button>
      </motion.div>
    </div>
  );

  const renderFakeCall = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="bg-gray-900 text-white min-h-screen flex flex-col"
    >
      {/* Fake Call Interface */}
      <div className="flex-1 flex flex-col justify-center items-center p-6">
        <div className="text-center mb-8">
          <div className="w-32 h-32 bg-gray-700 rounded-full mx-auto mb-4 flex items-center justify-center">
            <Users className="w-16 h-16 text-gray-400" />
          </div>
          <h2 className="text-2xl font-semibold mb-2">Mom</h2>
          <p className="text-gray-400">Calling...</p>
          <div className="text-3xl font-mono mt-4">{formatTime(callDuration)}</div>
        </div>

        {/* Call Controls */}
        <div className="flex space-x-6">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center"
          >
            <Phone className="w-6 h-6 text-gray-400" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={endFakeCall}
            className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center"
          >
            <Phone className="w-6 h-6 transform rotate-180" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center"
          >
            <AlertCircle className="w-6 h-6 text-gray-400" />
          </motion.button>
        </div>

        <p className="text-gray-400 text-sm mt-8 text-center">
          This is a fake call interface to help you in uncomfortable situations
        </p>
      </div>
    </motion.div>
  );

  const renderSafetyTips = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">Safety Guide</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setActiveFeature(null)}
          className="text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Safety Tips */}
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-700 flex items-center">
          <Shield className="w-5 h-5 mr-2 text-blue-600" />
          Safety Tips
        </h3>
        {safetyTips.map((tip) => (
          <motion.div
            key={tip.id}
            whileHover={{ scale: 1.01 }}
            className="bg-white rounded-lg p-4 shadow border border-gray-200"
          >
            <h4 className="font-medium text-gray-800 mb-2">{tip.title}</h4>
            <p className="text-sm text-gray-600">{tip.content}</p>
            <span className={`inline-block mt-2 px-2 py-1 text-xs rounded-full ${
              tip.category === 'emergency' ? 'bg-red-100 text-red-700' :
              tip.category === 'walking' ? 'bg-green-100 text-green-700' :
              tip.category === 'transport' ? 'bg-blue-100 text-blue-700' :
              'bg-gray-100 text-gray-700'
            }`}>
              {tip.category}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Emergency Helplines */}
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-700 flex items-center">
          <Phone className="w-5 h-5 mr-2 text-red-600" />
          Emergency Helplines
        </h3>
        {emergencyHelplines.map((helpline, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.01 }}
            onClick={() => window.open(`tel:${helpline.number}`, '_self')}
            className="bg-white rounded-lg p-4 shadow border border-gray-200 cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-800">{helpline.name}</h4>
                <p className="text-sm text-gray-600">{helpline.description}</p>
              </div>
              <div className="text-xl font-bold text-blue-600">{helpline.number}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-purple-600 text-white p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 hover:bg-purple-700 p-2 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <h1 className="text-xl font-bold flex items-center">
            <Shield className="w-6 h-6 mr-2" />
            Women Safety
          </h1>
          <div className="w-20"></div>
        </div>
      </div>

      <div className="p-4">
        <AnimatePresence mode="wait">
          {activeFeature === 'fake-call' ? renderFakeCall() :
           activeFeature === 'safety-tips' ? renderSafetyTips() :
           renderMainFeatures()}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default WomenSafety;