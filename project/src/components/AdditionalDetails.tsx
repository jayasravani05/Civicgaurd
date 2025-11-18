import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Clock, Phone, Building, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

const AdditionalDetails: React.FC = () => {
  const navigate = useNavigate();
  const { type } = useParams<{ type: 'criminal' | 'civic' }>();
  const [severity, setSeverity] = useState('');
  const [priority, setPriority] = useState('');
  const [notifyAuthorities, setNotifyAuthorities] = useState(false);
  const [anonymousReport, setAnonymousReport] = useState(false);

  const handleContinue = () => {
    if (type === 'criminal' && !severity) {
      alert('Please select severity level before continuing.');
      return;
    }
    if (type === 'civic' && !priority) {
      alert('Please select priority level before continuing.');
      return;
    }
    
    sessionStorage.setItem('reportDetails', JSON.stringify({
      severity: type === 'criminal' ? severity : '',
      priority: type === 'civic' ? priority : '',
      notifyAuthorities,
      anonymousReport
    }));
    navigate(`/report-issue/${type}/preview`);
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
            onClick={() => navigate(`/report-issue/${type}/media`)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-2xl font-bold text-gray-800 ml-4">Additional Details</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center mb-4">
            <Settings className="w-6 h-6 text-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-800">Final Details</h2>
          </div>

          <div className="space-y-6">
            {/* Criminal Issue - Severity */}
            {type === 'criminal' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <AlertTriangle className="w-4 h-4 inline mr-1 text-red-600" />
                  Severity Level *
                </label>
                <div className="space-y-3">
                  {[
                    { id: 'emergency', label: 'Emergency', desc: 'Immediate police response required', color: 'red' },
                    { id: 'urgent', label: 'Urgent', desc: 'Requires prompt attention', color: 'orange' },
                    { id: 'normal', label: 'Normal', desc: 'Standard processing time', color: 'green' }
                  ].map((option) => (
                    <div
                      key={option.id}
                      onClick={() => setSeverity(option.id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        severity === option.id
                          ? `border-${option.color}-500 bg-${option.color}-50`
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                          severity === option.id ? `bg-${option.color}-500 border-${option.color}-500` : 'border-gray-300'
                        }`} />
                        <div>
                          <h3 className="font-medium text-gray-800">{option.label}</h3>
                          <p className="text-sm text-gray-600">{option.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Civic Issue - Priority */}
            {type === 'civic' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <Clock className="w-4 h-4 inline mr-1 text-blue-600" />
                  Priority Level *
                </label>
                <div className="space-y-3">
                  {[
                    { id: 'urgent', label: 'Urgent', desc: 'Requires immediate attention', color: 'red' },
                    { id: 'high', label: 'High', desc: 'Needs prompt action', color: 'orange' },
                    { id: 'medium', label: 'Medium', desc: 'Standard processing priority', color: 'blue' },
                    { id: 'low', label: 'Low', desc: 'Can be addressed in due time', color: 'green' }
                  ].map((option) => (
                    <div
                      key={option.id}
                      onClick={() => setPriority(option.id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        priority === option.id
                          ? `border-${option.color}-500 bg-${option.color}-50`
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center">
                        <div className={`w-4 h-4 rounded-full border-2 mr-3 ${
                          priority === option.id ? `bg-${option.color}-500 border-${option.color}-500` : 'border-gray-300'
                        }`} />
                        <div>
                          <h3 className="font-medium text-gray-800">{option.label}</h3>
                          <p className="text-sm text-gray-600">{option.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Notification Settings */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <label className="flex items-center p-4 bg-gray-50 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyAuthorities}
                  onChange={(e) => setNotifyAuthorities(e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <div className="ml-3">
                  <div className="flex items-center">
                    {type === 'criminal' ? (
                      <Phone className="w-4 h-4 text-red-600 mr-1" />
                    ) : (
                      <Building className="w-4 h-4 text-blue-600 mr-1" />
                    )}
                    <h3 className="font-medium text-gray-800">
                      Notify {type === 'criminal' ? 'Police' : 'Municipality'}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-600">
                    Send immediate notification to relevant authorities
                  </p>
                </div>
              </label>

              <label className="flex items-center p-4 bg-gray-50 rounded-xl cursor-pointer">
                <input
                  type="checkbox"
                  checked={anonymousReport}
                  onChange={(e) => setAnonymousReport(e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <div className="ml-3">
                  <h3 className="font-medium text-gray-800">Submit Anonymously</h3>
                  <p className="text-sm text-gray-600">
                    Hide your identity from the public report
                  </p>
                </div>
              </label>
            </motion.div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleContinue}
            disabled={(type === 'criminal' && !severity) || (type === 'civic' && !priority)}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            Preview Report
          </motion.button>
        </div>

        <div className="mt-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
          <p className="text-sm text-yellow-800">
            ⚠️ <strong>Note:</strong> {type === 'criminal' ? 'For life-threatening emergencies, call 112 immediately.' : 'High priority issues will be escalated to relevant departments.'}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default AdditionalDetails;
