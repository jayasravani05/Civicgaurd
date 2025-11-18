import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import EmergencySOS from './EmergencySOS';
import WomenSafety from './WomenSafety';
import HelplineNumbers from './HelplineNumbers';
import LocalDiscussionsV2 from './LocalDiscussionsV2';
import CommunityPolls from './CommunityPolls';
import UpdatesAlerts from './UpdatesAlerts';
import { 
  Home, 
  AlertCircle, 
  Users, 
  MapPin, 
  Shield, 
  Bell,
  LogOut,
  Plus,
  ThumbsUp,
  MessageCircle,
  Filter,
  Clock,
  X,
  Check,
  Eye,
  Calendar,
  TrendingUp,
  Building,
  Bus,
  Star,
  Heart,
  Navigation,
  Zap,
  MapPin as MapIcon,
  Timer,
  CheckCircle,
  AlertTriangle,
  Accessibility,
  Phone
} from 'lucide-react';

interface DashboardProps {
  onLogout: () => void;
}

interface Issue {
  id: string | number;
  title: string;
  description: string;
  status: string;
  category?: string;
  locality?: string;
  upvotes: number;
  comments: number;
  timeAgo: string;
  timestamp: number;
  isReported?: boolean;
  image: string;
}

const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('issues');
  const [activeSafetyComponent, setActiveSafetyComponent] = useState<string | null>(null);
  const [activeCommunityComponent, setActiveCommunityComponent] = useState<string | null>(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [backendIssues, setBackendIssues] = useState<Issue[]>([]);
  const [filters, setFilters] = useState({
    locality: 'all',
    status: 'all',
    category: 'all',
    timeRange: 'all',
    sortBy: 'recent'
  });

  // Fetch issues from backend on component mount
  useEffect(() => {
    const loadIssues = async () => {
      try {
        const token = localStorage.getItem('authToken');
        const response = await fetch('http://localhost:5000/api/issues', {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        });

        if (response.ok) {
          const result = await response.json();
          const issues = result.data?.issues || [];
          
          // Transform backend issues to frontend format
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const transformedIssues: Issue[] = issues.map((issue: any) => ({
            id: issue._id,
            title: issue.title,
            description: issue.description,
            status: issue.status,
            category: issue.category,
            locality: issue.location?.city || issue.location?.address || 'Unknown Location',
            upvotes: issue.votes?.upvotes || 0,
            comments: issue.comments?.length || 0,
            timeAgo: getTimeAgo(new Date(issue.createdAt)),
            timestamp: new Date(issue.createdAt).getTime(),
            isReported: false,
            image: issue.media?.[0]?.url || 'https://images.pexels.com/photos/2827392/pexels-photo-2827392.jpeg?auto=compress&cs=tinysrgb&w=400'
          }));

          setBackendIssues(transformedIssues);
        }
      } catch (error) {
        console.error('Failed to fetch issues:', error);
      }
    };

    loadIssues();
  }, []);

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  // Facilities state
  const [favoriteRestrooms, setFavoriteRestrooms] = useState<string[]>([]);
  const [favoriteBusStops, setFavoriteBusStops] = useState<string[]>([]);
  const [facilitiesFilter, setFacilitiesFilter] = useState('all');
  
  // Modal states for facilities
  const [showRestroomDetails, setShowRestroomDetails] = useState(false);
  const [showBusDetails, setShowBusDetails] = useState(false);
  const [showAccessibilityDetails, setShowAccessibilityDetails] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<{id: number, name: string, type: string, score: number, address: string, features: string[], hours: string, phone: string} | null>(null);
  const navigate = useNavigate();

  const tabs = [
    { id: 'issues', label: 'Issues', icon: AlertCircle },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'facilities', label: 'Facilities', icon: MapPin },
    { id: 'safety', label: 'Safety', icon: Shield },
    { id: 'updates', label: 'Updates', icon: Bell }
  ];

  // Get user's reported issues from localStorage
  const getUserReportedIssues = () => {
    const savedReports = JSON.parse(localStorage.getItem('userReports') || '[]');
    // Ensure each report has proper fields
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return savedReports.map((report: any) => ({
      ...report,
      // Make sure we have all required fields with defaults
      title: report.title || 'Untitled Issue',
      description: report.description || 'No description provided',
      status: report.status || 'pending',
      category: report.category || 'others',
      locality: report.locality || 'Unknown Location',
      upvotes: report.upvotes || 0,
      comments: report.comments || 0,
      timeAgo: report.timeAgo || 'Just now',
      timestamp: report.timestamp || Date.now(),
      isReported: true,
      image: report.image || 'https://images.pexels.com/photos/2827392/pexels-photo-2827392.jpeg?auto=compress&cs=tinysrgb&w=400'
    }));
  };

  const mockIssues = [
    ...backendIssues, // Issues from MongoDB backend
    ...getUserReportedIssues(), // Issues from localStorage
    {
      id: 'system-1',
      title: 'Pothole on Main Street',
      description: 'Large pothole causing traffic issues near the intersection. Vehicle damage reported by multiple residents.',
      status: 'pending',
      category: 'roads',
      locality: 'Downtown',
      upvotes: 24,
      comments: 8,
      timeAgo: '2 hours ago',
      timestamp: Date.now() - 2 * 60 * 60 * 1000,
      isReported: false,
      image: 'https://images.pexels.com/photos/416978/pexels-photo-416978.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      id: 'system-2',
      title: 'Broken Street Light',
      description: 'Street light not working for 3 days. Safety concern for pedestrians during evening hours.',
      status: 'resolved',
      category: 'streetlights',
      locality: 'Park Avenue',
      upvotes: 15,
      comments: 3,
      timeAgo: '1 day ago',
      timestamp: Date.now() - 24 * 60 * 60 * 1000,
      isReported: false,
      image: 'https://images.pexels.com/photos/162031/dubai-tower-arab-khalifa-162031.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      id: 'system-3',
      title: 'Water Leakage',
      description: 'Major water leak from main pipeline. Water wastage and road flooding observed.',
      status: 'in-progress',
      category: 'water',
      locality: 'City Center',
      upvotes: 32,
      comments: 12,
      timeAgo: '4 hours ago',
      timestamp: Date.now() - 4 * 60 * 60 * 1000,
      isReported: false,
      image: 'https://images.pexels.com/photos/68763/pexels-photo-68763.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      id: 'system-4',
      title: 'Garbage Not Collected',
      description: 'Garbage not collected for past 3 days in residential area. Health and sanitation concern.',
      status: 'pending',
      category: 'waste',
      locality: 'Residential Zone A',
      upvotes: 18,
      comments: 6,
      timeAgo: '6 hours ago',
      timestamp: Date.now() - 6 * 60 * 60 * 1000,
      isReported: false,
      image: 'https://images.pexels.com/photos/2827392/pexels-photo-2827392.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      id: 'system-5',
      title: 'Bus Stop Shelter Damaged',
      description: 'Bus stop shelter roof is broken, passengers getting wet during rain.',
      status: 'pending',
      category: 'public-transport',
      locality: 'Market Square',
      upvotes: 9,
      comments: 2,
      timeAgo: '12 hours ago',
      timestamp: Date.now() - 12 * 60 * 60 * 1000,
      isReported: false,
      image: 'https://images.pexels.com/photos/2105644/pexels-photo-2105644.jpeg?auto=compress&cs=tinysrgb&w=400'
    }
  ];

  // Filter issues based on current filters
  const filteredIssues = mockIssues.filter(issue => {
    if (filters.locality !== 'all' && issue.locality !== filters.locality) return false;
    if (filters.status !== 'all' && issue.status !== filters.status) return false;
    if (filters.category !== 'all' && issue.category !== filters.category) return false;
    
    const now = Date.now();
    if (filters.timeRange === 'today' && (now - issue.timestamp) > 24 * 60 * 60 * 1000) return false;
    if (filters.timeRange === 'week' && (now - issue.timestamp) > 7 * 24 * 60 * 60 * 1000) return false;
    
    return true;
  }).sort((a, b) => {
    if (filters.sortBy === 'recent') return b.timestamp - a.timestamp;
    if (filters.sortBy === 'popular') return b.upvotes - a.upvotes;
    if (filters.sortBy === 'comments') return b.comments - a.comments;
    return 0;
  });

  // Filter Modal Component
  const FilterModal = () => (
    <AnimatePresence>
      {showFilterModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-2xl p-6 w-full max-w-md max-h-96 overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Filter Issues</h3>
              <button
                onClick={() => setShowFilterModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Locality Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Locality
                </label>
                <select
                  value={filters.locality}
                  onChange={(e) => setFilters({...filters, locality: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Areas</option>
                  <option value="Downtown">Downtown</option>
                  <option value="Park Avenue">Park Avenue</option>
                  <option value="City Center">City Center</option>
                  <option value="Residential Zone A">Residential Zone A</option>
                  <option value="Market Square">Market Square</option>
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({...filters, status: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Filter className="w-4 h-4 inline mr-1" />
                  Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters({...filters, category: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Categories</option>
                  <option value="roads">Roads</option>
                  <option value="streetlights">Streetlights</option>
                  <option value="water">Water</option>
                  <option value="waste">Waste</option>
                  <option value="public-transport">Public Transport</option>
                  <option value="safety">Safety</option>
                  <option value="others">Others</option>
                </select>
              </div>

              {/* Time Range Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Time Range
                </label>
                <select
                  value={filters.timeRange}
                  onChange={(e) => setFilters({...filters, timeRange: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <TrendingUp className="w-4 h-4 inline mr-1" />
                  Sort By
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="recent">Most Recent</option>
                  <option value="popular">Most Popular</option>
                  <option value="comments">Most Commented</option>
                </select>
              </div>

              {/* Apply/Clear Buttons */}
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => {
                    setFilters({
                      locality: 'all',
                      status: 'all',
                      category: 'all',
                      timeRange: 'all',
                      sortBy: 'recent'
                    });
                  }}
                  className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowFilterModal(false)}
                  className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Apply
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  // Issue Detail Modal Component
  const IssueDetailModal = () => (
    <AnimatePresence>
      {selectedIssue && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-96 overflow-y-auto"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedIssue.title}</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {selectedIssue.locality}
                  </span>
                  <span className="flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {selectedIssue.timeAgo}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    selectedIssue.status === 'resolved' ? 'bg-green-100 text-green-800' :
                    selectedIssue.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {selectedIssue.status.charAt(0).toUpperCase() + selectedIssue.status.slice(1).replace('-', ' ')}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedIssue(null)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Image */}
              <img
                src={selectedIssue.image}
                alt={selectedIssue.title}
                className="w-full h-48 rounded-xl object-cover"
              />

              {/* Description */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
                <p className="text-gray-700 leading-relaxed">{selectedIssue.description}</p>
              </div>

              {/* Category */}
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <Filter className="w-4 h-4 text-gray-500 mr-2" />
                  <span className="text-sm text-gray-600">Category:</span>
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm font-medium">
                    {selectedIssue.category ? selectedIssue.category.charAt(0).toUpperCase() + selectedIssue.category.slice(1).replace('-', ' ') : 'General'}
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center space-x-6 pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <ThumbsUp className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-gray-900">{selectedIssue.upvotes}</span>
                  <span className="text-gray-600">upvotes</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MessageCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-gray-900">{selectedIssue.comments}</span>
                  <span className="text-gray-600">comments</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Eye className="w-5 h-5 text-purple-600" />
                  <span className="text-gray-600">View details</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4">
                <button className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center">
                  <ThumbsUp className="w-4 h-4 mr-2" />
                  Upvote
                </button>
                <button className="flex-1 py-3 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Comment
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  const renderIssuesTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Local Issues</h2>
        <div className="flex space-x-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFilterModal(true)}
            className="flex items-center px-4 py-2 bg-gray-100 rounded-xl text-gray-700 hover:bg-gray-200 transition-colors"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/report-issue')}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Report Issue
          </motion.button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredIssues.map((issue, index) => (
          <motion.div
            key={issue.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => setSelectedIssue(issue)}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 cursor-pointer hover:shadow-xl transition-shadow"
          >
            <div className="flex items-start space-x-4">
              <img
                src={issue.image}
                alt={issue.title}
                className="w-20 h-20 rounded-xl object-cover"
              />
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="font-bold text-gray-900">{issue.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    issue.status === 'resolved' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {issue.status}
                  </span>
                </div>
                <p className="text-gray-600 mb-3">{issue.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button className="flex items-center text-gray-500 hover:text-blue-600">
                      <ThumbsUp className="w-4 h-4 mr-1" />
                      {issue.upvotes}
                    </button>
                    <button className="flex items-center text-gray-500 hover:text-blue-600">
                      <MessageCircle className="w-4 h-4 mr-1" />
                      {issue.comments}
                    </button>
                  </div>
                  <div className="flex items-center text-gray-400 text-sm">
                    <Clock className="w-4 h-4 mr-1" />
                    {issue.timeAgo}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  const renderCommunityTab = () => {
    // If a community component is active, render it
    if (activeCommunityComponent === 'discussions') {
      return <LocalDiscussionsV2 onBack={() => setActiveCommunityComponent(null)} />;
    }
    if (activeCommunityComponent === 'polls') {
      return <CommunityPolls onBack={() => setActiveCommunityComponent(null)} />;
    }

    // Otherwise render the main community hub
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Community Hub</h2>
        <div className="space-y-4">
          {/* Local Discussions */}
          <motion.button
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setActiveCommunityComponent('discussions')}
            className="w-full bg-white rounded-xl p-6 text-left border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <MessageCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-lg">Local Discussions</h3>
                <p className="text-gray-600 text-sm mt-1">Connect with neighbors and discuss local matters</p>
              </div>
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            </div>
          </motion.button>
          
          {/* Community Polls */}
          <motion.button
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setActiveCommunityComponent('polls')}
            className="w-full bg-white rounded-xl p-6 text-left border border-gray-200 hover:border-green-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center group-hover:bg-green-100 transition-colors">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-lg">Community Polls</h3>
                <p className="text-gray-600 text-sm mt-1">Participate in local polls and make your voice heard</p>
              </div>
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            </div>
          </motion.button>
        </div>
      </div>
    );
  };

  const renderFacilitiesTab = () => {
    // Real sample data for facilities with actual locations and details
    const restroomData = {
      rating: 4.2,
      count: 24,
      accessible: 18,
      familyFriendly: 12,
      locations: [
        { id: 1, name: 'Central Park Restrooms', address: '123 Park Ave', rating: 4.5, accessible: true, familyFriendly: true, distance: '0.2 miles', status: 'Open' },
        { id: 2, name: 'City Hall Public Facility', address: '456 Main St', rating: 4.8, accessible: true, familyFriendly: true, distance: '0.3 miles', status: 'Open' },
        { id: 3, name: 'Shopping Mall - Level 1', address: '789 Commerce St', rating: 4.1, accessible: true, familyFriendly: false, distance: '0.5 miles', status: 'Open' },
        { id: 4, name: 'Train Station Platform', address: '321 Transit Way', rating: 3.8, accessible: true, familyFriendly: true, distance: '0.7 miles', status: 'Open' },
        { id: 5, name: 'Library Ground Floor', address: '654 Knowledge Blvd', rating: 4.3, accessible: true, familyFriendly: true, distance: '0.8 miles', status: 'Open' }
      ]
    };

    const busData = {
      nextBuses: [
        { route: '101', time: '3 min', destination: 'Downtown Plaza', busNumber: 'BUS-2847', delayed: false, crowding: 'Low' },
        { route: '205', time: '8 min', destination: 'Airport Terminal', busNumber: 'BUS-1923', delayed: false, crowding: 'Medium' },
        { route: '47', time: '12 min', destination: 'Shopping Mall', busNumber: 'BUS-3456', delayed: true, crowding: 'High' }
      ],
      delays: 1,
      stopName: 'Main Street & 5th Avenue',
      stopId: 'ST-001',
      nearbyStops: [
        { name: 'Oak Street Station', distance: '0.1 miles', routes: ['101', '205'] },
        { name: 'Central Hub', distance: '0.3 miles', routes: ['47', '89', '102'] }
      ]
    };

    const accessibilityData = {
      score: 85,
      facilities: [
        { 
          id: 1, 
          name: 'City Hall', 
          type: 'Public Building', 
          score: 92, 
          address: '100 Government Way',
          features: ['Wheelchair ramps', 'Accessible restrooms', 'Braille signage', 'Hearing loop'],
          hours: '8:00 AM - 6:00 PM',
          phone: '(555) 123-4567'
        },
        { 
          id: 2, 
          name: 'Central Library', 
          type: 'Public Building', 
          score: 88, 
          address: '200 Reading St',
          features: ['Wheelchair access', 'Accessible computers', 'Large print books', 'Audio books'],
          hours: '9:00 AM - 8:00 PM',
          phone: '(555) 234-5678'
        },
        { 
          id: 3, 
          name: 'Metro Station A', 
          type: 'Transport', 
          score: 75, 
          address: '300 Transit Ave',
          features: ['Elevator access', 'Tactile strips', 'Audio announcements'],
          hours: '5:00 AM - 12:00 AM',
          phone: '(555) 345-6789'
        }
      ]
    };

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Local Facilities</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Public Restrooms Card */}
          <motion.div
            whileHover={{ scale: 1.02, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
            className="bg-white rounded-2xl shadow-lg p-6 cursor-pointer border border-gray-100 hover:border-blue-200 transition-all"
            style={{ minHeight: '280px' }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Building className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-bold text-xl text-gray-800">Public Restrooms</h3>
            </div>

            {/* Map Thumbnail with real info */}
            <div 
              className="bg-blue-50 rounded-lg h-20 mb-4 flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-colors relative"
              onClick={() => setShowRestroomDetails(true)}
            >
              <MapIcon className="w-8 h-8 text-blue-400" />
              <div className="ml-2 text-center">
                <div className="text-blue-600 font-medium">View {restroomData.count} Locations</div>
                <div className="text-xs text-blue-500">Nearest: 0.2 miles away</div>
              </div>
            </div>

            {/* Rating and Quick Info */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[1,2,3,4,5].map(star => (
                      <Star key={star} className={`w-4 h-4 ${star <= Math.floor(restroomData.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <span className="text-sm font-medium">{restroomData.rating}</span>
                </div>
                <span className="text-sm text-gray-500">{restroomData.count} locations</span>
              </div>
              
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <Accessibility className="w-4 h-4 text-green-600" />
                  <span className="text-green-600">{restroomData.accessible} accessible</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <span className="text-blue-600">{restroomData.familyFriendly} family-friendly</span>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-2">
              <button 
                className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-1"
                onClick={() => setShowRestroomDetails(true)}
              >
                <Navigation className="w-4 h-4" />
                Find Nearest
              </button>
              <button 
                className="flex-1 border border-gray-300 text-gray-700 py-2 px-3 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                onClick={() => setShowRestroomDetails(true)}
              >
                Details
              </button>
              <button 
                className={`p-2 rounded-lg border transition-colors ${favoriteRestrooms.includes('main') ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:bg-gray-50'}`}
                onClick={() => setFavoriteRestrooms(prev => 
                  prev.includes('main') ? prev.filter(id => id !== 'main') : [...prev, 'main']
                )}
              >
                <Heart className={`w-4 h-4 ${favoriteRestrooms.includes('main') ? 'text-red-500 fill-current' : 'text-gray-400'}`} />
              </button>
            </div>
          </motion.div>

          {/* Bus Stops Card */}
          <motion.div
            whileHover={{ scale: 1.02, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
            className="bg-white rounded-2xl shadow-lg p-6 cursor-pointer border border-gray-100 hover:border-yellow-200 transition-all"
            style={{ minHeight: '280px' }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Bus className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-xl text-gray-800">Bus Stops</h3>
                <div className="text-sm text-gray-600">{busData.stopName}</div>
              </div>
            </div>

            {/* Live Schedule with real data */}
            <div className="mb-4">
              <h4 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                <Timer className="w-4 h-4 text-green-500" />
                Live Arrivals
                {busData.delays > 0 && (
                  <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded">{busData.delays} delayed</span>
                )}
              </h4>
              <div className="space-y-2">
                {busData.nextBuses.map((bus, index) => (
                  <div key={index} className={`flex items-center justify-between p-2 rounded-lg ${bus.delayed ? 'bg-orange-50 border border-orange-200' : 'bg-gray-50'}`}>
                    <div className="flex items-center gap-3">
                      <span className={`text-white px-2 py-1 rounded text-xs font-bold ${bus.delayed ? 'bg-orange-500' : 'bg-yellow-600'}`}>{bus.route}</span>
                      <div>
                        <div className="text-sm text-gray-800">{bus.destination}</div>
                        <div className="text-xs text-gray-500">#{bus.busNumber}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${bus.delayed ? 'text-orange-600' : 'text-green-600'}`}>
                        {bus.time} {bus.delayed && '(delayed)'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {bus.crowding === 'High' && '🔴 Crowded'}
                        {bus.crowding === 'Medium' && '🟡 Moderate'}
                        {bus.crowding === 'Low' && '🟢 Available'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-2">
              <button 
                className="flex-1 bg-yellow-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-yellow-700 transition-colors flex items-center justify-center gap-1"
                onClick={() => setShowBusDetails(true)}
              >
                <Zap className="w-4 h-4" />
                Live Map
              </button>
              <button 
                className="flex-1 border border-gray-300 text-gray-700 py-2 px-3 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                onClick={() => setShowBusDetails(true)}
              >
                Route Plan
              </button>
              <button 
                className={`p-2 rounded-lg border transition-colors ${favoriteBusStops.includes('main') ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:bg-gray-50'}`}
                onClick={() => setFavoriteBusStops(prev => 
                  prev.includes('main') ? prev.filter(id => id !== 'main') : [...prev, 'main']
                )}
              >
                <Heart className={`w-4 h-4 ${favoriteBusStops.includes('main') ? 'text-red-500 fill-current' : 'text-gray-400'}`} />
              </button>
            </div>
          </motion.div>

          {/* Accessibility Card */}
          <motion.div
            whileHover={{ scale: 1.02, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
            className="bg-white rounded-2xl shadow-lg p-6 cursor-pointer border border-gray-100 hover:border-purple-200 transition-all"
            style={{ minHeight: '280px' }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Accessibility className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-bold text-xl text-gray-800">Accessibility</h3>
            </div>

            {/* Accessibility Score */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">Area Accessibility Score</span>
                <span className="text-lg font-bold text-purple-600">{accessibilityData.score}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-600 h-2 rounded-full transition-all duration-500" style={{width: `${accessibilityData.score}%`}}></div>
              </div>
            </div>

            {/* Facility List with real data */}
            <div className="mb-4">
              <h4 className="font-medium text-gray-800 mb-3">Nearby Accessible Facilities</h4>
              <div className="space-y-2">
                {accessibilityData.facilities.slice(0, 2).map((facility, index) => (
                  <div 
                    key={index} 
                    className="flex items-center justify-between p-2 bg-purple-50 rounded-lg cursor-pointer hover:bg-purple-100 transition-colors"
                    onClick={() => setSelectedFacility(facility)}
                  >
                    <div>
                      <div className="text-sm font-medium">{facility.name}</div>
                      <div className="text-xs text-gray-500">{facility.type} • {facility.features.length} features</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-medium text-purple-600">{facility.score}%</span>
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex gap-2">
              <button 
                className="flex-1 bg-purple-600 text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors flex items-center justify-center gap-1"
                onClick={() => setShowAccessibilityDetails(true)}
              >
                <MapIcon className="w-4 h-4" />
                View All
              </button>
              <button 
                className="flex-1 border border-gray-300 text-gray-700 py-2 px-3 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                onClick={() => setShowAccessibilityDetails(true)}
              >
                Guide
              </button>
            </div>
          </motion.div>
        </div>

        {/* Filter Section */}
        <div className="bg-white rounded-xl shadow p-4">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="font-medium text-gray-700">Filter facilities:</span>
            <div className="flex gap-2 flex-wrap">
              {['all', 'accessible', 'family-friendly', 'high-rated'].map(filter => (
                <button
                  key={filter}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    facilitiesFilter === filter 
                      ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  onClick={() => setFacilitiesFilter(filter)}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1).replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Restroom Details Modal */}
        {showRestroomDetails && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-xl font-bold">Public Restrooms Near You</h3>
                <button 
                  onClick={() => setShowRestroomDetails(false)}
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-4">
                <div className="grid gap-4">
                  {restroomData.locations.map((restroom) => (
                    <div key={restroom.id} className="border rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-lg">{restroom.name}</h4>
                          <p className="text-gray-600">{restroom.address}</p>
                          <p className="text-sm text-blue-600">{restroom.distance} away • {restroom.status}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            <span className="font-medium">{restroom.rating}</span>
                          </div>
                          <div className="flex gap-2 mt-1">
                            {restroom.accessible && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Accessible</span>}
                            {restroom.familyFriendly && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Family</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition-colors">
                          Get Directions
                        </button>
                        <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-50 transition-colors">
                          Reviews
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Bus Details Modal */}
        {showBusDetails && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-xl font-bold">Bus Stop Information</h3>
                <button 
                  onClick={() => setShowBusDetails(false)}
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-4">
                <div className="mb-6">
                  <h4 className="font-semibold text-lg mb-2">{busData.stopName}</h4>
                  <p className="text-gray-600">Stop ID: {busData.stopId}</p>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold mb-3">Live Arrivals</h5>
                    <div className="space-y-3">
                      {busData.nextBuses.map((bus, index) => (
                        <div key={index} className="border rounded-lg p-3">
                          <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2">
                              <span className="bg-yellow-600 text-white px-2 py-1 rounded text-sm font-bold">Route {bus.route}</span>
                              <span className="font-medium">{bus.destination}</span>
                            </div>
                            <span className="text-lg font-bold text-green-600">{bus.time}</span>
                          </div>
                          <div className="text-sm text-gray-600">
                            <p>Bus: {bus.busNumber}</p>
                            <p>Crowding: {bus.crowding}</p>
                            {bus.delayed && <p className="text-orange-600">⚠️ This bus is running late</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h5 className="font-semibold mb-3">Nearby Stops</h5>
                    <div className="space-y-3">
                      {busData.nearbyStops.map((stop, index) => (
                        <div key={index} className="border rounded-lg p-3">
                          <h6 className="font-medium">{stop.name}</h6>
                          <p className="text-sm text-gray-600">{stop.distance} away</p>
                          <p className="text-sm text-blue-600">Routes: {stop.routes.join(', ')}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Accessibility Details Modal */}
        {showAccessibilityDetails && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-xl font-bold">Accessibility Information</h3>
                <button 
                  onClick={() => setShowAccessibilityDetails(false)}
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-4">
                <div className="grid gap-4">
                  {accessibilityData.facilities.map((facility) => (
                    <div key={facility.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-semibold text-lg">{facility.name}</h4>
                          <p className="text-gray-600">{facility.address}</p>
                          <p className="text-sm text-gray-500">{facility.type}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-purple-600">{facility.score}%</div>
                          <div className="text-sm text-gray-500">Accessibility</div>
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <h5 className="font-medium mb-2">Accessibility Features:</h5>
                        <div className="flex flex-wrap gap-2">
                          {facility.features.map((feature, index) => (
                            <span key={index} className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-sm">
                              {feature}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <strong>Hours:</strong> {facility.hours}
                        </div>
                        <div>
                          <strong>Phone:</strong> {facility.phone}
                        </div>
                      </div>
                      
                      <div className="flex gap-2 mt-3">
                        <button className="bg-purple-600 text-white px-4 py-2 rounded text-sm hover:bg-purple-700 transition-colors">
                          Get Directions
                        </button>
                        <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded text-sm hover:bg-gray-50 transition-colors">
                          Call
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Facility Detail Modal */}
        {selectedFacility && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="text-xl font-bold">{selectedFacility.name}</h3>
                <button 
                  onClick={() => setSelectedFacility(null)}
                  className="text-gray-400 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-4">
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Accessibility Score</span>
                    <span className="text-2xl font-bold text-purple-600">{selectedFacility.score}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-600 h-2 rounded-full" style={{width: `${selectedFacility.score}%`}}></div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Address</h4>
                    <p className="text-gray-700">{selectedFacility.address}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Accessibility Features</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedFacility.features.map((feature: string, index: number) => (
                        <div key={index} className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold mb-1">Hours</h4>
                      <p className="text-gray-700">{selectedFacility.hours}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-1">Phone</h4>
                      <p className="text-gray-700">{selectedFacility.phone}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6">
                  <button className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors">
                    Get Directions
                  </button>
                  <button className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors">
                    Call Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderSafetyTab = () => {
    // If a safety component is active, render it
    if (activeSafetyComponent === 'emergency-sos') {
      return <EmergencySOS onBack={() => setActiveSafetyComponent(null)} />;
    }
    if (activeSafetyComponent === 'women-safety') {
      return <WomenSafety onBack={() => setActiveSafetyComponent(null)} />;
    }
    if (activeSafetyComponent === 'helpline-numbers') {
      return <HelplineNumbers onBack={() => setActiveSafetyComponent(null)} />;
    }

    // Otherwise render the main safety center
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Safety Center</h2>
        <div className="space-y-4">
          {/* Emergency SOS */}
          <motion.button
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setActiveSafetyComponent('emergency-sos')}
            className="w-full bg-white rounded-xl p-6 text-left border border-gray-200 hover:border-red-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center group-hover:bg-red-100 transition-colors">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-lg">Emergency SOS</h3>
                <p className="text-gray-600 text-sm mt-1">Instant emergency assistance with location sharing</p>
              </div>
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            </div>
          </motion.button>
          
          {/* Women Safety */}
          <motion.button
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setActiveSafetyComponent('women-safety')}
            className="w-full bg-white rounded-xl p-6 text-left border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center group-hover:bg-purple-100 transition-colors">
                <Shield className="w-6 h-6 text-purple-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-lg">Women Safety</h3>
                <p className="text-gray-600 text-sm mt-1">Dedicated safety features and resources</p>
              </div>
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            </div>
          </motion.button>
          
          {/* Emergency Helplines */}
          <motion.button
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setActiveSafetyComponent('helpline-numbers')}
            className="w-full bg-white rounded-xl p-6 text-left border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 group"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                <Phone className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-lg">Emergency Helplines</h3>
                <p className="text-gray-600 text-sm mt-1">Quick access to emergency contact numbers</p>
              </div>
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            </div>
          </motion.button>
        </div>
      </div>
    );
  };

  const renderUpdatesTab = () => (
    <UpdatesAlerts />
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'issues': return renderIssuesTab();
      case 'community': return renderCommunityTab();
      case 'facilities': return renderFacilitiesTab();
      case 'safety': return renderSafetyTab();
      case 'updates': return renderUpdatesTab();
      default: return renderIssuesTab();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Home className="w-8 h-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">CivicVoice</h1>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onLogout}
              className="flex items-center px-4 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </motion.button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {renderTabContent()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
        <div className="max-w-md mx-auto">
          <div className="flex justify-around items-center">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <motion.button
                  key={tab.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center py-2 px-3 rounded-lg transition-colors ${
                    isActive 
                      ? 'text-blue-600 bg-blue-50' 
                      : 'text-gray-500 hover:text-blue-600'
                  }`}
                >
                  <Icon className="w-6 h-6 mb-1" />
                  <span className="text-xs font-medium">{tab.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom padding to account for fixed navigation */}
      <div className="h-20"></div>
      
      {/* Filter Modal */}
      <FilterModal />
      
      {/* Issue Detail Modal */}
      <IssueDetailModal />
    </div>
  );
};

export default Dashboard;