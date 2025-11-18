

import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import LanguageSelection from './components/LanguageSelection';
import UserTypeSelection from './components/UserTypeSelection';
import AdminLogin from './components/AdminLogin';
import PhoneInput from './components/PhoneInput';
import OTPVerification from './components/OTPVerification';
import ProfileCompletion from './components/ProfileCompletion';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import ReportTypeSelection from './components/ReportTypeSelection';
import LocationSelection from './components/LocationSelection';
import CategorySelection from './components/CategorySelection';
import ReportDescription from './components/ReportDescription';
import MediaUpload from './components/MediaUpload';
import AdditionalDetails from './components/AdditionalDetails';
import ReportPreview from './components/ReportPreview';
import ReportSuccess from './components/ReportSuccess';
import LocalDiscussionsV2 from './components/LocalDiscussionsV2.tsx';
import CommunityPolls from './components/CommunityPolls';

function App() {
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userType, setUserType] = useState<'admin' | 'user' | null>(null);

  const handleLanguageSelect = (language: string) => {
    setSelectedLanguage(language);
    localStorage.setItem('selectedLanguage', language);
  };

  const handleUserTypeSelect = (type: 'admin' | 'user') => {
    setUserType(type);
    localStorage.setItem('userType', type);
  };

  const handleAuthentication = (isAdmin: boolean = false) => {
    setIsAuthenticated(true);
    setIsAdmin(isAdmin);
    localStorage.setItem('isAuthenticated', 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setIsAdmin(false);
    setUserType(null);
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userType');
  };

  // Component wrappers for navigation
  function DashboardWrapper() {
    return (
      <Dashboard 
        onLogout={handleLogout}
      />
    );
  }

  function ProfileCompletionWrapper() {
    const navigate = useNavigate();
    return (
      <ProfileCompletion onComplete={() => {
        handleAuthentication(false);
        navigate('/dashboard');
      }} />
    );
  }

  function CommunityHub() {
    const navigate = useNavigate();
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <h1 className="text-2xl font-bold mb-4">Community Hub</h1>
        <div className="space-y-4">
          <button 
            onClick={() => navigate('/community/discussions')}
            className="w-full bg-blue-600 text-white p-4 rounded-lg"
          >
            Local Discussions
          </button>
          <button 
            onClick={() => navigate('/community/polls')}
            className="w-full bg-green-600 text-white p-4 rounded-lg"
          >
            Community Polls
          </button>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <AnimatePresence mode="wait">
          <Routes>
            <Route 
              path="/" 
              element={
                !selectedLanguage ? (
                  <LanguageSelection onLanguageSelect={handleLanguageSelect} />
                ) : !userType ? (
                  <UserTypeSelection onUserTypeSelect={handleUserTypeSelect} />
                ) : userType === 'admin' && !isAuthenticated ? (
                  <AdminLogin onAuthentication={() => handleAuthentication(true)} />
                ) : userType === 'user' && !isAuthenticated ? (
                  <Navigate to="/phone-input" replace />
                ) : isAuthenticated && isAdmin ? (
                  <Navigate to="/admin-dashboard" replace />
                ) : isAuthenticated ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <Navigate to="/phone-input" replace />
                )
              } 
            />
            {/* Community Hub Route */}
            <Route path="/community" element={<CommunityHub />} />
            {/* Placeholder routes for discussions and polls */}
            <Route path="/community/discussions" element={<LocalDiscussionsV2 />} />
            <Route path="/community/polls" element={<CommunityPolls />} />
            <Route 
              path="/phone-input" 
              element={
                userType === 'user' && !isAuthenticated ? (
                  <PhoneInput />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            <Route 
              path="/otp-verification" 
              element={<OTPVerification />} 
            />
            <Route 
              path="/profile-completion" 
              element={<ProfileCompletionWrapper />} 
            />
            <Route 
              path="/dashboard" 
              element={
                isAuthenticated && !isAdmin ? (
                  <DashboardWrapper />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            <Route 
              path="/admin-dashboard" 
              element={
                isAuthenticated && isAdmin ? (
                  <AdminDashboard onLogout={handleLogout} />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            {/* Report Issue Routes */}
            <Route 
              path="/report-issue" 
              element={
                isAuthenticated && !isAdmin ? (
                  <ReportTypeSelection />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            <Route 
              path="/report-issue/:type/location" 
              element={
                isAuthenticated && !isAdmin ? (
                  <LocationSelection />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            <Route 
              path="/report-issue/:type/category" 
              element={
                isAuthenticated && !isAdmin ? (
                  <CategorySelection />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            <Route 
              path="/report-issue/:type/description" 
              element={
                isAuthenticated && !isAdmin ? (
                  <ReportDescription />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            <Route 
              path="/report-issue/:type/media" 
              element={
                isAuthenticated && !isAdmin ? (
                  <MediaUpload />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            <Route 
              path="/report-issue/:type/details" 
              element={
                isAuthenticated && !isAdmin ? (
                  <AdditionalDetails />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            <Route 
              path="/report-issue/:type/preview" 
              element={
                isAuthenticated && !isAdmin ? (
                  <ReportPreview />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
            <Route 
              path="/report-issue/success/:trackingId" 
              element={
                isAuthenticated && !isAdmin ? (
                  <ReportSuccess />
                ) : (
                  <Navigate to="/" replace />
                )
              } 
            />
          </Routes>
        </AnimatePresence>
      </div>
    </Router>
  );
}

export default App;