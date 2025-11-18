import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Eye, MapPin, FileText, Camera, Settings, Send, AlertTriangle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

interface LocationData {
  address?: string | {
    street?: string;
    houseNumber?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    formattedAddress: string;
  };
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  timestamp?: Date;
}

interface DescriptionData {
  description: string;
  detailedNotes?: string;
}

interface MediaFile {
  name: string;
  size: number;
  type: string;
  preview: string;
}

interface DetailsData {
  severity?: string;
  priority?: string;
  notifyAuthorities?: boolean;
  anonymousReport?: boolean;
}

interface ReportData {
  location: LocationData;
  category: string;
  description: DescriptionData;
  media: MediaFile[];
  details: DetailsData;
}

const ReportPreview: React.FC = () => {
  const navigate = useNavigate();
  const { type } = useParams<{ type: 'criminal' | 'civic' }>();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Collect all report data from sessionStorage
    const location = JSON.parse(sessionStorage.getItem('reportLocation') || '{}');
    const category = sessionStorage.getItem('reportCategory') || '';
    const description = JSON.parse(sessionStorage.getItem('reportDescription') || '{}');
    const media = JSON.parse(sessionStorage.getItem('reportMedia') || '[]');
    const details = JSON.parse(sessionStorage.getItem('reportDetails') || '{}');

    setReportData({
      location,
      category,
      description,
      media,
      details
    });
  }, []);

  const generateTrackingId = () => {
    const prefix = type === 'criminal' ? 'CR' : 'CV';
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `${prefix}${timestamp}${random}`;
  };

  // Helper function to get address string
  const getAddressString = (location: LocationData): string => {
    if (!location || !location.address) return 'Unknown Location';
    
    if (typeof location.address === 'string') {
      return location.address;
    } else {
      return location.address.formattedAddress || 'Unknown Location';
    }
  };

  const handleSubmit = async () => {
    if (!reportData) return;
    
    setIsSubmitting(true);
    
    try {
      // Get auth token
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        alert('Please login to submit a report');
        setIsSubmitting(false);
        return;
      }

      // Prepare location data
      const locationData = getAddressString(reportData.location);
      const locationObj = typeof reportData.location.address === 'object' && reportData.location.address 
        ? reportData.location.address 
        : { formattedAddress: locationData };

      // Prepare media data with base64 images
      const mediaData = reportData.media.map(file => ({
        type: 'image' as const,
        url: file.preview, // This is base64 data URL
        filename: file.name,
        uploadedAt: new Date()
      }));

      // Prepare issue data for backend
      const issueData = {
        title: reportData.description.description,
        description: reportData.description.detailedNotes || reportData.description.description,
        category: mapCategory(reportData.category),
        priority: type === 'criminal' ? 
          mapPriority(reportData.details.severity || 'medium') : 
          mapPriority(reportData.details.priority || 'medium'),
        location: {
          address: locationObj.formattedAddress || locationData,
          city: locationObj.city || 'Unknown',
          state: locationObj.state || 'Unknown',
          postalCode: locationObj.postalCode,
          latitude: reportData.location.latitude || 0,
          longitude: reportData.location.longitude || 0
        },
        media: mediaData,
        tags: [],
        isPublic: !reportData.details.anonymousReport
      };

      // Send to backend
      const response = await fetch('http://localhost:5000/api/issues', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(issueData)
      });

      const result = await response.json();

      if (!response.ok) {
        console.error('Backend error response:', result);
        throw new Error(result.message || result.error || `Server error: ${response.status}`);
      }

      const trackingId = result.data?.issue?._id || generateTrackingId();
      
      // Create issue object for localStorage (for offline viewing)
      const newIssue = {
        id: result.data?.issue?._id || trackingId,
        title: reportData.description.description,
        description: reportData.description.detailedNotes || reportData.description.description,
        status: 'pending',
        category: reportData.category,
        locality: getAddressString(reportData.location),
        upvotes: 0,
        comments: 0,
        timeAgo: 'Just now',
        timestamp: Date.now(),
        isReported: true,
        image: reportData.media.length > 0 ? reportData.media[0].preview : 'https://images.pexels.com/photos/2827392/pexels-photo-2827392.jpeg?auto=compress&cs=tinysrgb&w=400'
      };

      // Save to localStorage for quick access
      const existingReports = JSON.parse(localStorage.getItem('userReports') || '[]');
      existingReports.unshift(newIssue);
      localStorage.setItem('userReports', JSON.stringify(existingReports));
      
      // Store tracking ID
      sessionStorage.setItem('lastReportId', trackingId);
      
      // Clear session data
      sessionStorage.removeItem('reportLocation');
      sessionStorage.removeItem('reportCategory');
      sessionStorage.removeItem('reportDescription');
      sessionStorage.removeItem('reportMedia');
      sessionStorage.removeItem('reportDetails');
      
      setIsSubmitting(false);
      navigate(`/report-issue/success/${trackingId}`);
    } catch (error) {
      console.error('Submit error:', error);
      console.error('Auth token exists:', localStorage.getItem('authToken') ? 'Yes' : 'No');
      setIsSubmitting(false);
      const errorMessage = error instanceof Error ? error.message : 'Failed to submit report. Please try again.';
      alert(`Error: ${errorMessage}\n\nPlease check:\n1. Backend server is running on port 5000\n2. You are logged in\n3. Check browser console for details`);
    }
  };

  // Map frontend categories to backend categories
  const mapCategory = (cat: string): string => {
    const categoryMap: Record<string, string> = {
      'roads': 'roads',
      'streetlights': 'electricity',
      'water': 'water',
      'waste': 'waste_management',
      'public-transport': 'other',
      'safety': 'public_safety',
      'harassment': 'public_safety',
      'theft': 'public_safety',
      'accident': 'public_safety',
      'others': 'other'
    };
    return categoryMap[cat] || 'other';
  };

  // Map frontend priority/severity to backend priority
  const mapPriority = (priority: string): string => {
    const priorityMap: Record<string, string> = {
      'emergency': 'urgent',
      'urgent': 'urgent',
      'high': 'high',
      'normal': 'medium',
      'medium': 'medium',
      'low': 'low'
    };
    return priorityMap[priority] || 'medium';
  };

  const getCategoryLabel = (cat: string) => {
    const labels: Record<string, string> = {
      'safety': 'Safety',
      'harassment': 'Harassment',
      'theft': 'Theft',
      'accident': 'Accident',
      'roads': 'Roads',
      'streetlights': 'Streetlights',
      'water': 'Water',
      'waste': 'Waste',
      'public-transport': 'Public Transport',
      'others': 'Others'
    };
    return labels[cat] || cat;
  };

  if (!reportData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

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
            onClick={() => navigate(`/report-issue/${type}/details`)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-2xl font-bold text-gray-800 ml-4">Preview Report</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center mb-4">
            <Eye className="w-6 h-6 text-blue-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-800">Report Summary</h2>
          </div>

          <div className="space-y-6">
            {/* Report Type */}
            <div className="flex items-start">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                type === 'criminal' ? 'bg-red-100' : 'bg-blue-100'
              }`}>
                {type === 'criminal' ? (
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                ) : (
                  <Clock className="w-6 h-6 text-blue-600" />
                )}
              </div>
              <div className="ml-4 flex-1">
                <h3 className="font-medium text-gray-800">
                  {type === 'criminal' ? 'Criminal Issue' : 'Civic Issue'}
                </h3>
                <p className="text-sm text-gray-600">{getCategoryLabel(reportData.category)}</p>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-start">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <MapPin className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4 flex-1">
                <h3 className="font-medium text-gray-800">Location</h3>
                <p className="text-sm text-gray-600">{getAddressString(reportData.location)}</p>
                {reportData.location && typeof reportData.location.address === 'object' && reportData.location.address.postalCode && (
                  <p className="text-xs text-gray-500 mt-1">
                    PIN Code: {reportData.location.address.postalCode}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="flex items-start">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <FileText className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4 flex-1">
                <h3 className="font-medium text-gray-800">Description</h3>
                <p className="text-sm text-gray-600">{reportData.description.description}</p>
                {reportData.description.detailedNotes && (
                  <p className="text-sm text-gray-500 mt-1">{reportData.description.detailedNotes}</p>
                )}
              </div>
            </div>

            {/* Media */}
            {reportData.media.length > 0 && (
              <div className="flex items-start">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <Camera className="w-6 h-6 text-orange-600" />
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="font-medium text-gray-800">Media Files</h3>
                  <p className="text-sm text-gray-600">{reportData.media.length} file(s) attached</p>
                </div>
              </div>
            )}

            {/* Details */}
            <div className="flex items-start">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                <Settings className="w-6 h-6 text-gray-600" />
              </div>
              <div className="ml-4 flex-1">
                <h3 className="font-medium text-gray-800">Priority</h3>
                <p className="text-sm text-gray-600">
                  {type === 'criminal' ? 
                    (reportData.details.severity ? reportData.details.severity.charAt(0).toUpperCase() + reportData.details.severity.slice(1) : 'Normal') :
                    (reportData.details.priority ? reportData.details.priority.charAt(0).toUpperCase() + reportData.details.priority.slice(1) : 'Normal')
                  }
                </p>
                {reportData.details.notifyAuthorities && (
                  <p className="text-sm text-blue-600 mt-1">
                    ✓ Authorities will be notified
                  </p>
                )}
                {reportData.details.anonymousReport && (
                  <p className="text-sm text-gray-500 mt-1">
                    ✓ Anonymous submission
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Submitting Report...
            </>
          ) : (
            <>
              <Send className="w-5 h-5 mr-2" />
              Submit Report
            </>
          )}
        </motion.button>

        <div className="mt-4 p-4 bg-green-50 rounded-xl border border-green-200">
          <p className="text-sm text-green-800 text-center">
            🔒 Your report will be securely submitted to the relevant authorities for review and action.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default ReportPreview;
