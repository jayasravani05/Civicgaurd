import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Building2, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

const ReportTypeSelection: React.FC = () => {
  const navigate = useNavigate();

  const handleReportType = (type: 'criminal' | 'civic') => {
    navigate(`/report-issue/${type}/location`);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 p-4"
    >
      <div className="max-w-md mx-auto">
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-2xl font-bold text-gray-800 ml-4">Report an Issue</h1>
        </div>

        <div className="space-y-6">
          {/* Criminal Issue Card */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleReportType('criminal')}
            className="bg-white rounded-2xl shadow-lg p-6 border border-red-100 hover:shadow-xl transition-all duration-300 cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center group-hover:bg-red-200 transition-colors">
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
              <div className="ml-4">
                <h2 className="text-xl font-bold text-gray-800">🛑 Report Criminal Issue</h2>
              </div>
            </div>
            <p className="text-gray-600 text-sm">
              Report theft, harassment, suspicious activity, accidents, and other safety concerns
            </p>
          </motion.div>

          {/* Civic Issue Card */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleReportType('civic')}
            className="bg-white rounded-2xl shadow-lg p-6 border border-blue-100 hover:shadow-xl transition-all duration-300 cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <Building2 className="w-8 h-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <h2 className="text-xl font-bold text-gray-800">🏙️ Report Civic Issue</h2>
              </div>
            </div>
            <p className="text-gray-600 text-sm">
              Report potholes, waste management, water issues, lighting, and public infrastructure
            </p>
          </motion.div>
        </div>

        <div className="mt-8 p-4 bg-blue-50 rounded-xl">
          <p className="text-sm text-blue-800 text-center">
            Your reports help improve community safety and infrastructure. All submissions are reviewed by relevant authorities.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default ReportTypeSelection;
