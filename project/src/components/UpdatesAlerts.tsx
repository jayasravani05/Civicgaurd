import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  BellOff, 
  MapPin, 
  CheckCircle, 
  AlertTriangle, 
  CloudRain, 
  Car, 
  Shield, 
  ThumbsUp,
  Filter,
  Clock
} from 'lucide-react';

interface Update {
  id: string;
  title: string;
  message: string;
  category: 'traffic' | 'safety' | 'civic' | 'weather' | 'emergency';
  type: 'info' | 'warning' | 'success' | 'alert';
  timestamp: Date;
  isRead: boolean;
  canAcknowledge: boolean;
  acknowledged: boolean;
  location?: string;
  additionalInfo?: {
    photos?: string[];
    mapLink?: string;
    details?: string;
  };
}

interface UpdatesAlertsProps {
  onBack?: () => void;
}

const UpdatesAlerts: React.FC<UpdatesAlertsProps> = () => {
  const [updates, setUpdates] = useState<Update[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedUpdate, setExpandedUpdate] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'All Updates', icon: Bell, color: 'text-gray-600' },
    { id: 'traffic', label: 'Traffic', icon: Car, color: 'text-blue-600' },
    { id: 'safety', label: 'Safety', icon: Shield, color: 'text-red-600' },
    { id: 'civic', label: 'Civic Issues', icon: CheckCircle, color: 'text-green-600' },
    { id: 'weather', label: 'Weather', icon: CloudRain, color: 'text-purple-600' },
    { id: 'emergency', label: 'Emergency', icon: AlertTriangle, color: 'text-orange-600' }
  ];

  // Initialize with sample data
  useEffect(() => {
    const sampleUpdates: Update[] = [
      {
        id: '1',
        title: 'Traffic Update',
        message: 'Heavy traffic reported on Highway 1. Use alternate routes.',
        category: 'traffic',
        type: 'warning',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        isRead: false,
        canAcknowledge: true,
        acknowledged: false,
        location: 'Highway 1, Downtown',
        additionalInfo: {
          mapLink: 'https://maps.google.com',
          details: 'Expected delay: 25-30 minutes. Alternative routes: State Route 2 or Main Street.'
        }
      },
      {
        id: '2',
        title: 'Issue Resolved',
        message: 'Pothole on Oak Street has been fixed. Thanks for reporting!',
        category: 'civic',
        type: 'success',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        isRead: false,
        canAcknowledge: true,
        acknowledged: false,
        location: 'Oak Street, Block 300',
        additionalInfo: {
          photos: ['before.jpg', 'after.jpg'],
          details: 'Repair completed this morning. Road surface has been restored to full functionality.'
        }
      },
      {
        id: '3',
        title: 'Weather Alert',
        message: 'Heavy rain expected this evening. Drive carefully.',
        category: 'weather',
        type: 'alert',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        isRead: true,
        canAcknowledge: false,
        acknowledged: false,
        additionalInfo: {
          details: 'Rainfall expected: 2-3 inches. Potential for flooding in low-lying areas.'
        }
      },
      {
        id: '4',
        title: 'Safety Notice',
        message: 'Street lighting maintenance on Elm Street tonight 10 PM - 6 AM.',
        category: 'safety',
        type: 'info',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
        isRead: true,
        canAcknowledge: true,
        acknowledged: true,
        location: 'Elm Street, Residential Area'
      },
      {
        id: '5',
        title: 'Emergency Alert',
        message: 'Road closure on Main Street due to water main break. Emergency repairs in progress.',
        category: 'emergency',
        type: 'alert',
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        isRead: false,
        canAcknowledge: true,
        acknowledged: false,
        location: 'Main Street, City Center',
        additionalInfo: {
          details: 'Estimated repair time: 4-6 hours. Please use alternate routes. Emergency services have full access.'
        }
      }
    ];

    setUpdates(sampleUpdates);
  }, []);

  const getUpdateIcon = (category: string, type: string) => {
    const iconProps = { className: "w-5 h-5" };
    
    switch (category) {
      case 'traffic':
        return <Car {...iconProps} />;
      case 'safety':
        return <Shield {...iconProps} />;
      case 'civic':
        return type === 'success' ? <CheckCircle {...iconProps} /> : <AlertTriangle {...iconProps} />;
      case 'weather':
        return <CloudRain {...iconProps} />;
      case 'emergency':
        return <AlertTriangle {...iconProps} />;
      default:
        return <Bell {...iconProps} />;
    }
  };

  const getCardStyle = (category: string, type: string) => {
    const baseStyle = "border-l-4 ";
    
    switch (category) {
      case 'traffic':
        return baseStyle + "border-blue-500 bg-blue-50";
      case 'safety':
        return baseStyle + "border-red-500 bg-red-50";
      case 'civic':
        return type === 'success' 
          ? baseStyle + "border-green-500 bg-green-50"
          : baseStyle + "border-yellow-500 bg-yellow-50";
      case 'weather':
        return baseStyle + "border-purple-500 bg-purple-50";
      case 'emergency':
        return baseStyle + "border-orange-500 bg-orange-50";
      default:
        return baseStyle + "border-gray-500 bg-gray-50";
    }
  };

  const getHeaderColor = (category: string) => {
    switch (category) {
      case 'traffic':
        return "text-blue-700";
      case 'safety':
        return "text-red-700";
      case 'civic':
        return "text-green-700";
      case 'weather':
        return "text-purple-700";
      case 'emergency':
        return "text-orange-700";
      default:
        return "text-gray-700";
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const markAsRead = (updateId: string) => {
    setUpdates(prev => prev.map(update => 
      update.id === updateId ? { ...update, isRead: true } : update
    ));
  };

  const acknowledgeUpdate = (updateId: string) => {
    setUpdates(prev => prev.map(update => 
      update.id === updateId 
        ? { ...update, acknowledged: !update.acknowledged, isRead: true }
        : update
    ));
  };

  const filteredUpdates = selectedCategory === 'all' 
    ? updates 
    : updates.filter(update => update.category === selectedCategory);

  const unreadCount = updates.filter(update => !update.isRead).length;

  return (
    <div className="max-w-4xl mx-auto py-2 px-2 md:px-4">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Updates & Alerts</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-gray-600 mt-1">
                {unreadCount} unread update{unreadCount !== 1 ? 's' : ''}
              </p>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <Filter className="w-4 h-4" />
            <span>Filter</span>
          </button>
        </div>

        {/* Filter Categories */}
        {showFilters && (
          <div className="bg-white border rounded-lg p-4 mb-4 shadow-sm">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
              {categories.map(category => {
                const Icon = category.icon;
                const isActive = selectedCategory === category.id;
                
                return (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                      isActive 
                        ? 'bg-blue-100 text-blue-700 border border-blue-200' 
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : category.color}`} />
                    <span className="text-sm font-medium">{category.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Updates List */}
      <div className="space-y-4">
        {filteredUpdates.length === 0 ? (
          <div className="text-center py-12">
            <BellOff className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Updates</h3>
            <p className="text-gray-600">
              {selectedCategory === 'all' 
                ? "No updates or alerts available at the moment."
                : `No ${categories.find(c => c.id === selectedCategory)?.label.toLowerCase()} updates available.`
              }
            </p>
          </div>
        ) : (
          filteredUpdates.map(update => (
            <div
              key={update.id}
              className={`${getCardStyle(update.category, update.type)} rounded-lg p-4 shadow-sm transition-all duration-200 ${
                !update.isRead ? 'shadow-md' : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <div className={`p-2 rounded-lg ${update.category === 'traffic' ? 'bg-blue-100' : 
                    update.category === 'safety' ? 'bg-red-100' :
                    update.category === 'civic' ? 'bg-green-100' :
                    update.category === 'weather' ? 'bg-purple-100' : 'bg-orange-100'
                  }`}>
                    {getUpdateIcon(update.category, update.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className={`font-semibold ${getHeaderColor(update.category)}`}>
                        {update.title}
                        {!update.isRead && (
                          <span className="inline-block w-2 h-2 bg-blue-500 rounded-full ml-2"></span>
                        )}
                      </h3>
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimeAgo(update.timestamp)}</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-700 mb-2">{update.message}</p>
                    
                    {update.location && (
                      <div className="flex items-center space-x-1 text-sm text-gray-600 mb-2">
                        <MapPin className="w-3 h-3" />
                        <span>{update.location}</span>
                      </div>
                    )}

                    <div className="flex items-center space-x-3">
                      {!update.isRead && (
                        <button
                          onClick={() => markAsRead(update.id)}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Mark as read
                        </button>
                      )}
                      
                      {update.canAcknowledge && (
                        <button
                          onClick={() => acknowledgeUpdate(update.id)}
                          className={`flex items-center space-x-1 text-xs font-medium transition-colors ${
                            update.acknowledged 
                              ? 'text-green-600 hover:text-green-800'
                              : 'text-gray-600 hover:text-gray-800'
                          }`}
                        >
                          <ThumbsUp className={`w-3 h-3 ${update.acknowledged ? 'fill-current' : ''}`} />
                          <span>{update.acknowledged ? 'Acknowledged' : 'Acknowledge'}</span>
                        </button>
                      )}
                      
                      {update.additionalInfo && (
                        <button
                          onClick={() => setExpandedUpdate(
                            expandedUpdate === update.id ? null : update.id
                          )}
                          className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                          {expandedUpdate === update.id ? 'Less details' : 'More details'}
                        </button>
                      )}
                    </div>

                    {/* Expanded Details */}
                    {expandedUpdate === update.id && update.additionalInfo && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        {update.additionalInfo.details && (
                          <p className="text-sm text-gray-600 mb-2">
                            {update.additionalInfo.details}
                          </p>
                        )}
                        
                        {update.additionalInfo.mapLink && (
                          <a
                            href={update.additionalInfo.mapLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
                          >
                            <MapPin className="w-3 h-3" />
                            <span>View on Map</span>
                          </a>
                        )}
                        
                        {update.additionalInfo.photos && (
                          <div className="mt-2">
                            <p className="text-xs text-gray-500 mb-1">
                              Before/After Photos Available
                            </p>
                            <div className="flex space-x-2">
                              {update.additionalInfo.photos.map((photo, index) => (
                                <div
                                  key={`${photo}-${index}`}
                                  className="w-16 h-16 bg-gray-200 rounded border flex items-center justify-center text-xs text-gray-500"
                                >
                                  📷
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick Actions */}
      {filteredUpdates.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="flex justify-center space-x-4">
            <button
              onClick={() => {
                setUpdates(prev => prev.map(update => ({ ...update, isRead: true })));
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium"
            >
              Mark All as Read
            </button>
            <button
              onClick={() => {
                const updatedList = updates.filter(update => update.isRead);
                setUpdates(updatedList);
              }}
              className="px-4 py-2 text-sm text-red-600 hover:text-red-800 font-medium"
            >
              Clear Read Updates
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UpdatesAlerts;