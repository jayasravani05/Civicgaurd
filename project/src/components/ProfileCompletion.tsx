import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { User, Mail, CreditCard, Check } from 'lucide-react';

interface ProfileCompletionProps {
  onComplete: () => void;
}

interface ProfileForm {
  fullName: string;
  email: string;
  aadhaarNumber: string;
}

const ProfileCompletion: React.FC<ProfileCompletionProps> = ({ onComplete }) => {
  const [isLoading, setIsLoading] = useState(false);
  
  const { register, handleSubmit, formState: { errors } } = useForm<ProfileForm>();

  const onSubmit = async (data: ProfileForm) => {
    setIsLoading(true);
    try {
      // Get phone number from previous step
      const phoneNumber = localStorage.getItem('phoneNumber');
      
      // Split full name into first and last name
      const nameParts = data.fullName.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || 'User';

      // Prepare registration data
      const registrationData = {
        firstName,
        lastName,
        email: data.email,
        password: 'TempPassword123!', // Strong password meeting requirements
        phone: phoneNumber ? `+91${phoneNumber}` : '+919876543210',
        role: 'citizen',
        location: {
          address: 'Default Address',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400001',
          coordinates: {
            type: 'Point',
            coordinates: [72.8777, 19.0760] // Mumbai coordinates [longitude, latitude]
          }
        }
      };

      console.log('Sending registration data:', registrationData); // Debug log

      // Register user with backend API
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      });

      const result = await response.json();

      if (response.ok) {
        // Store user data and token
        localStorage.setItem('userProfile', JSON.stringify(data));
        localStorage.setItem('authToken', result.data.token);
        localStorage.setItem('userId', result.data.user.id);
        alert('✅ Registration successful! Welcome to CivicVoice!');
        setIsLoading(false);
        onComplete();
      } else {
        console.error('Registration error:', result); // Debug log
        // Show specific validation errors if available
        let errorMessage = result.message || 'Registration failed';
        if (result.errors && result.errors.length > 0) {
          errorMessage += '\n\nErrors:\n' + result.errors.map((err: { msg: string }) => `• ${err.msg}`).join('\n');
        }
        throw new Error(errorMessage);
      }
    } catch (error) {
      setIsLoading(false);
      const errorMessage = error instanceof Error ? error.message : 'Registration failed. Please try again.';
      alert(`Registration Error: ${errorMessage}`);
    }
  };

  const maskAadhaar = (value: string) => {
    return value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex items-center justify-center p-6"
    >
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md border border-gray-100"
      >
        <div className="text-center mb-8">
          <div className="bg-blue-600 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Profile</h2>
          <p className="text-gray-600">Help us serve you better with these details</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                {...register('fullName', { 
                  required: 'Full name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters'
                  }
                })}
                type="text"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200"
                placeholder="Enter your full name"
              />
            </div>
            {errors.fullName && (
              <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                {...register('email', { 
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                type="email"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200"
                placeholder="Enter your email"
              />
            </div>
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Aadhaar Number
            </label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                {...register('aadhaarNumber', { 
                  required: 'Aadhaar number is required',
                  pattern: {
                    value: /^\d{4}\s\d{4}\s\d{4}$/,
                    message: 'Enter valid Aadhaar number (XXXX XXXX XXXX)'
                  }
                })}
                type="text"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all duration-200"
                placeholder="XXXX XXXX XXXX"
                maxLength={14}
                onChange={(e) => {
                  e.target.value = maskAadhaar(e.target.value);
                }}
              />
            </div>
            {errors.aadhaarNumber && (
              <p className="text-red-500 text-sm mt-1">{errors.aadhaarNumber.message}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">
              Your Aadhaar is secure and used only for verification
            </p>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:opacity-50 flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Registering...
              </>
            ) : (
              <>
                <Check className="w-5 h-5 mr-2" />
                Register & Continue
              </>
            )}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default ProfileCompletion;