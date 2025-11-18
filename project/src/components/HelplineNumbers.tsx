import React, { useState } from 'react';
import { ArrowLeft, Phone, Shield, Heart, Flame, Truck, Home, Clock, MapPin, Star } from 'lucide-react';
import { motion } from 'framer-motion';

interface HelplineNumbersProps {
  onBack: () => void;
}

interface Helpline {
  id: string;
  name: string;
  number: string;
  description: string;
  category: 'emergency' | 'health' | 'women' | 'child' | 'civic' | 'disaster';
  icon: React.ReactNode;
  color: string;
  available: string;
  isFavorite?: boolean;
}

const HelplineNumbers: React.FC<HelplineNumbersProps> = ({ onBack }) => {
  const [favorites, setFavorites] = useState<string[]>(['1', '2', '5']);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [recentCalls, setRecentCalls] = useState<string[]>([]);

  const helplines: Helpline[] = [
    {
      id: '1',
      name: 'Police',
      number: '911',
      description: 'Emergency Police Services',
      category: 'emergency',
      icon: <Shield className="w-6 h-6" />,
      color: 'bg-blue-600',
      available: '24/7'
    },
    {
      id: '2',
      name: 'Ambulance',
      number: '911',
      description: 'Medical Emergency Services',
      category: 'health',
      icon: <Heart className="w-6 h-6" />,
      color: 'bg-red-600',
      available: '24/7'
    },
    {
      id: '3',
      name: 'Fire Department',
      number: '911',
      description: 'Fire & Rescue Services',
      category: 'emergency',
      icon: <Flame className="w-6 h-6" />,
      color: 'bg-orange-600',
      available: '24/7'
    },
    {
      id: '4',
      name: "Women's Helpline",
      number: '1091',
      description: '24/7 Women in Distress',
      category: 'women',
      icon: <Shield className="w-6 h-6" />,
      color: 'bg-purple-600',
      available: '24/7'
    },
    {
      id: '5',
      name: 'Local Civic Emergency',
      number: '311',
      description: 'Non-Emergency City Services',
      category: 'civic',
      icon: <Home className="w-6 h-6" />,
      color: 'bg-green-600',
      available: '6 AM - 10 PM'
    },
    {
      id: '6',
      name: 'Poison Control',
      number: '1-800-222-1222',
      description: 'Poison Emergency Hotline',
      category: 'health',
      icon: <Heart className="w-6 h-6" />,
      color: 'bg-pink-600',
      available: '24/7'
    },
    {
      id: '7',
      name: 'Child Helpline',
      number: '1-800-THE-LOST',
      description: 'Missing & Exploited Children',
      category: 'child',
      icon: <Shield className="w-6 h-6" />,
      color: 'bg-yellow-600',
      available: '24/7'
    },
    {
      id: '8',
      name: 'Disaster Management',
      number: '1-800-621-3362',
      description: 'Emergency Disaster Response',
      category: 'disaster',
      icon: <Truck className="w-6 h-6" />,
      color: 'bg-gray-600',
      available: '24/7'
    },
    {
      id: '9',
      name: 'Domestic Violence',
      number: '1-800-799-7233',
      description: 'National Domestic Violence Hotline',
      category: 'women',
      icon: <Heart className="w-6 h-6" />,
      color: 'bg-indigo-600',
      available: '24/7'
    },
    {
      id: '10',
      name: 'Mental Health Crisis',
      number: '988',
      description: 'Suicide & Crisis Lifeline',
      category: 'health',
      icon: <Heart className="w-6 h-6" />,
      color: 'bg-teal-600',
      available: '24/7'
    }
  ];

  const categories = [
    { id: 'all', name: 'All', count: helplines.length },
    { id: 'emergency', name: 'Emergency', count: helplines.filter(h => h.category === 'emergency').length },
    { id: 'health', name: 'Health', count: helplines.filter(h => h.category === 'health').length },
    { id: 'women', name: 'Women Safety', count: helplines.filter(h => h.category === 'women').length },
    { id: 'civic', name: 'Civic', count: helplines.filter(h => h.category === 'civic').length },
  ];

  const filteredHelplines = selectedCategory === 'all' 
    ? helplines 
    : helplines.filter(h => h.category === selectedCategory);

  const favoriteHelplines = helplines.filter(h => favorites.includes(h.id));

  const makeCall = (helpline: Helpline) => {
    // Add to recent calls if not already there
    if (!recentCalls.includes(helpline.id)) {
      setRecentCalls(prev => [helpline.id, ...prev.slice(0, 4)]);
    }
    
    // Open phone dialer
    window.open(`tel:${helpline.number}`, '_self');
  };

  const toggleFavorite = (helplineId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setFavorites(prev => 
      prev.includes(helplineId)
        ? prev.filter(id => id !== helplineId)
        : [...prev, helplineId]
    );
  };

  const renderHelplineCard = (helpline: Helpline) => (
    <motion.div
      key={helpline.id}
      whileHover={{ scale: 1.01, y: -1 }}
      whileTap={{ scale: 0.99 }}
      onClick={() => makeCall(helpline)}
      className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md border border-gray-200 cursor-pointer transition-all duration-200"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
            {React.cloneElement(helpline.icon as React.ReactElement, { 
              className: "w-4 h-4 text-gray-600" 
            })}
          </div>
          <div>
            <h3 className="font-medium text-gray-900 text-sm">{helpline.name}</h3>
            <p className="text-xs text-gray-500">{helpline.description}</p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => toggleFavorite(helpline.id, e)}
          className={`p-1 rounded-md transition-colors ${
            favorites.includes(helpline.id)
              ? 'text-yellow-500'
              : 'text-gray-300 hover:text-gray-400'
          }`}
        >
          <Star className={`w-4 h-4 ${favorites.includes(helpline.id) ? 'fill-current' : ''}`} />
        </motion.button>
      </div>
      
      {/* Number and availability */}
      <div className="flex items-center justify-between mb-3">
        <div className="text-xl font-bold text-gray-900">{helpline.number}</div>
        <div className="flex items-center text-xs text-gray-400">
          <Clock className="w-3 h-3 mr-1" />
          {helpline.available}
        </div>
      </div>
      
      {/* Call button */}
      <motion.div
        whileHover={{ scale: 1.01 }}
        className="bg-blue-50 hover:bg-blue-100 text-blue-700 p-2.5 rounded-lg flex items-center justify-center space-x-2 transition-colors border border-blue-200"
      >
        <Phone className="w-4 h-4" />
        <span className="font-medium text-sm">Call Now</span>
      </motion.div>
      
      {/* Recent call indicator */}
      {recentCalls.includes(helpline.id) && (
        <div className="mt-2 text-xs text-green-600 font-medium flex items-center">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
          Recently called
        </div>
      )}
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center justify-between p-4">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <h1 className="text-lg font-semibold text-gray-900 flex items-center">
            <Phone className="w-5 h-5 mr-2 text-blue-600" />
            Emergency Helplines
          </h1>
          <div className="w-20"></div>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Quick Access - Favorites */}
        {favoriteHelplines.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-gray-800 flex items-center">
              <Star className="w-5 h-5 mr-2 text-yellow-500 fill-current" />
              Quick Access
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {favoriteHelplines.slice(0, 3).map(renderHelplineCard)}
            </div>
          </div>
        )}

        {/* Category Filters */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-800">Categories</h2>
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <motion.button
                key={category.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
                }`}
              >
                {category.name} ({category.count})
              </motion.button>
            ))}
          </div>
        </div>

        {/* Emergency Alert */}
        <motion.div
          whileHover={{ scale: 1.005 }}
          className="bg-blue-50 border border-blue-200 rounded-xl p-4"
        >
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <Phone className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-800">Emergency Tip</h3>
              <p className="text-blue-700 text-sm">
                In life-threatening emergencies, call 911 immediately. These numbers are ready to dial instantly.
              </p>
            </div>
          </div>
        </motion.div>

        {/* All Helplines */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-800 flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-blue-600" />
            {selectedCategory === 'all' ? 'All Helplines' : `${categories.find(c => c.id === selectedCategory)?.name} Helplines`}
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {filteredHelplines.map(renderHelplineCard)}
          </div>
        </div>

        {/* Additional Info */}
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
          <h3 className="font-semibold text-gray-800 mb-3">Important Notes</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              All emergency services (911) are available 24/7
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              Keep your location services enabled for faster response
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              Add important numbers to your favorites for quick access
            </li>
            <li className="flex items-start">
              <span className="text-blue-600 mr-2">•</span>
              Some helplines may have specific operating hours
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default HelplineNumbers;