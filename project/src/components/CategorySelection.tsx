import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Shield, Car, UserX, AlertTriangle, HelpCircle, MapPin, Lightbulb, Droplets, Trash2, Bus } from 'lucide-react';
import { motion } from 'framer-motion';

const CategorySelection: React.FC = () => {
  const navigate = useNavigate();
  const { type } = useParams<{ type: 'criminal' | 'civic' }>();
  const [selectedCategory, setSelectedCategory] = useState('');

  const criminalCategories = [
    { id: 'safety', label: 'Safety', icon: Shield, description: 'General safety concerns and suspicious activities' },
    { id: 'harassment', label: 'Harassment', icon: UserX, description: 'Harassment, bullying, or threatening behavior' },
    { id: 'theft', label: 'Theft', icon: AlertTriangle, description: 'Theft, robbery, or stolen property' },
    { id: 'accident', label: 'Accident', icon: Car, description: 'Traffic accidents or vehicular incidents' },
    { id: 'others', label: 'Others', icon: HelpCircle, description: 'Other criminal activities not listed above' }
  ];

  const civicCategories = [
    { id: 'roads', label: 'Roads', icon: MapPin, description: 'Potholes, road damage, traffic signs, road maintenance' },
    { id: 'streetlights', label: 'Streetlights', icon: Lightbulb, description: 'Broken or malfunctioning street lighting' },
    { id: 'water', label: 'Water', icon: Droplets, description: 'Water supply issues, leaks, or drainage problems' },
    { id: 'waste', label: 'Waste', icon: Trash2, description: 'Garbage collection, littering, or sanitation issues' },
    { id: 'public-transport', label: 'Public Transport', icon: Bus, description: 'Bus stops, transport facilities, or accessibility' },
    { id: 'others', label: 'Others', icon: HelpCircle, description: 'Other civic infrastructure issues' }
  ];

  const categories = type === 'criminal' ? criminalCategories : civicCategories;
  const pageTitle = type === 'criminal' ? 'Criminal Issue Category' : 'Civic Issue Category';

  const handleContinue = () => {
    if (!selectedCategory) {
      alert('Please select a category before continuing.');
      return;
    }
    
    sessionStorage.setItem('reportCategory', selectedCategory);
    navigate(`/report-issue/${type}/description`);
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
            onClick={() => navigate(`/report-issue/${type}/location`)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-xl font-bold text-gray-800 ml-4">{pageTitle}</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Select the type of issue:</h2>
          
          <div className="space-y-3">
            {categories.map((category, index) => {
              const IconComponent = category.icon;
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedCategory === category.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start">
                    <IconComponent className={`w-6 h-6 mr-3 mt-1 ${
                      selectedCategory === category.id ? 'text-blue-600' : 'text-gray-600'
                    }`} />
                    <div>
                      <h3 className={`font-medium ${
                        selectedCategory === category.id ? 'text-blue-800' : 'text-gray-800'
                      }`}>
                        {category.label}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleContinue}
            disabled={!selectedCategory}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            Continue to Description
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default CategorySelection;
