import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle, Copy, Home, RotateCcw, Share2, Star } from 'lucide-react';
import { motion } from 'framer-motion';

const ReportSuccess: React.FC = () => {
  const navigate = useNavigate();
  const { trackingId } = useParams<{ trackingId: string }>();
  const [copied, setCopied] = useState(false);

  const copyTrackingId = () => {
    if (trackingId) {
      navigator.clipboard.writeText(trackingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareReport = () => {
    if (navigator.share && trackingId) {
      navigator.share({
        title: 'Report Submitted Successfully',
        text: `My report has been submitted with tracking ID: ${trackingId}`,
        url: window.location.href
      });
    } else {
      copyTrackingId();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 p-4 flex items-center justify-center"
    >
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
            className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle className="w-12 h-12 text-green-600" />
          </motion.div>

          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              Report Submitted Successfully!
            </h1>
            <p className="text-gray-600 mb-6">
              Thank you for being an active citizen. Your report has been received and will be reviewed by the relevant authorities.
            </p>
          </motion.div>

          {/* Tracking ID */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gray-50 rounded-xl p-4 mb-6"
          >
            <h3 className="text-sm font-medium text-gray-700 mb-2">Tracking ID</h3>
            <div className="flex items-center justify-between bg-white rounded-lg p-3 border">
              <span className="font-mono text-lg font-semibold text-blue-600">
                {trackingId}
              </span>
              <button
                onClick={copyTrackingId}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Copy className={`w-5 h-5 ${copied ? 'text-green-600' : 'text-gray-400'}`} />
              </button>
            </div>
            {copied && (
              <p className="text-sm text-green-600 mt-2">✓ Tracking ID copied to clipboard</p>
            )}
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="space-y-3"
          >
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
            >
              <Home className="w-5 h-5 mr-2" />
              Go to Dashboard
            </button>

            <div className="flex space-x-3">
              <button
                onClick={() => navigate('/report-issue')}
                className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center justify-center"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                New Report
              </button>

              <button
                onClick={shareReport}
                className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-xl font-medium hover:bg-gray-200 transition-colors flex items-center justify-center"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </button>
            </div>
          </motion.div>

          {/* Next Steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-200"
          >
            <h4 className="font-medium text-blue-800 mb-2">What happens next?</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Your report will be reviewed within 24-48 hours</li>
              <li>• Relevant authorities will be notified if necessary</li>
              <li>• You'll receive updates via notifications</li>
              <li>• Use your tracking ID to check status anytime</li>
            </ul>
          </motion.div>

          {/* Rating */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="mt-6 pt-6 border-t border-gray-200"
          >
            <p className="text-sm text-gray-600 mb-3">
              How was your reporting experience?
            </p>
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  className="p-1 hover:scale-110 transition-transform"
                >
                  <Star className="w-6 h-6 text-gray-300 hover:text-yellow-400" />
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default ReportSuccess;
