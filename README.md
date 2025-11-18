# CivicGuard - Civic Engagement Platform

A comprehensive civic engagement platform that enables citizens to report issues, track resolutions, and engage with their community and local authorities.

## 🌟 Features

### Core Functionality
- **Issue Reporting**: Report civic and criminal issues with location auto-detection
- **Real-time Location Detection**: Automatic address detection with PIN code extraction
- **Media Upload**: Upload photos and videos (base64 storage)
- **Issue Tracking**: Track reported issues from submission to resolution
- **Community Engagement**: Upvote/downvote, comments, and discussions
- **Dashboard**: View all issues in your area with filtering options

### Safety Features
- **Emergency SOS**: Quick access to emergency services
- **Women Safety**: Dedicated safety features and helpline numbers
- **Helpline Numbers**: Quick access to all emergency contacts

### Technical Features
- **Authentication**: JWT-based secure authentication
- **Real-time Updates**: Socket.IO for real-time notifications
- **Geolocation**: Automatic location detection with reverse geocoding
- **Responsive Design**: Mobile-first responsive UI

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **React Router** for navigation
- **Framer Motion** for animations
- **Tailwind CSS** for styling
- **Lucide React** for icons

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **MongoDB** with Mongoose ODM
- **Socket.IO** for real-time features
- **JWT** for authentication
- **Bcrypt** for password hashing

## 📋 Prerequisites

Before running this project, make sure you have:

- **Node.js** (v16 or higher)
- **MongoDB** (v5 or higher) - Running locally or remote connection
- **npm** or **yarn** package manager

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/jayasravani05/Civicgaurd.git
cd Civicgaurd
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
# Copy the example below and configure your settings
```

**Backend `.env` Configuration:**

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/civicvoice

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# CORS Configuration
CLIENT_URL=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# File Upload
MAX_FILE_SIZE=10485760
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd project

# Install dependencies
npm install
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# Windows (if installed as service)
# MongoDB should start automatically

# macOS (with Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### 5. Run the Application

**Terminal 1 - Start Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Start Frontend:**
```bash
cd project
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Docs**: http://localhost:5000/api

## 📱 Usage

### First Time Setup

1. **Open the application**: Navigate to http://localhost:5173
2. **Register an account**: Click "Get Started" or "Sign Up"
3. **Complete your profile**: Fill in your name, email, and location
4. **Start using**: Report issues, view community reports, engage with others

### Reporting an Issue

1. Click "Report Issue" button
2. Select issue type (Civic or Criminal)
3. Choose category
4. Auto-detect or manually enter location
5. Add description and details
6. Upload photos/videos (optional)
7. Set priority level
8. Review and submit

### Viewing Issues

1. Navigate to Dashboard
2. Browse issues in your area
3. Filter by category, status, or location
4. Click on any issue to view details
5. Upvote, comment, or track updates

## 🗂️ Project Structure

```
civicguard/
├── backend/                # Backend Node.js application
│   ├── src/
│   │   ├── config/        # Configuration files
│   │   ├── controllers/   # Route controllers
│   │   ├── middleware/    # Express middleware
│   │   ├── models/        # Mongoose models
│   │   ├── routes/        # API routes
│   │   ├── utils/         # Utility functions
│   │   └── server.ts      # Entry point
│   ├── uploads/           # File uploads directory
│   ├── package.json
│   └── tsconfig.json
│
├── project/               # Frontend React application
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── utils/         # Utility functions
│   │   ├── App.tsx        # Main App component
│   │   └── main.tsx       # Entry point
│   ├── public/            # Static assets
│   ├── package.json
│   └── vite.config.ts
│
└── README.md              # This file
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt for secure password storage
- **Rate Limiting**: Protection against brute force attacks
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured CORS for secure cross-origin requests
- **Helmet.js**: Security headers for Express app

## 🌍 Environment Variables

### Backend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Backend server port | 5000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/civicvoice |
| JWT_SECRET | Secret key for JWT tokens | (required) |
| JWT_EXPIRE | JWT token expiration time | 7d |
| CLIENT_URL | Frontend URL for CORS | http://localhost:5173 |

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/logout` - User logout

### Issues
- `GET /api/issues` - Get all issues (with filters)
- `POST /api/issues` - Create new issue (auth required)
- `GET /api/issues/:id` - Get issue by ID
- `PUT /api/issues/:id` - Update issue (auth required)
- `DELETE /api/issues/:id` - Delete issue (auth required)
- `POST /api/issues/:id/vote` - Vote on issue (auth required)
- `POST /api/issues/:id/comments` - Add comment (auth required)

### Users
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user (auth required)

## 🐛 Troubleshooting

### Backend won't start
- Ensure MongoDB is running
- Check if port 5000 is available
- Verify `.env` file exists with correct values
- Run `npm install` to ensure dependencies are installed

### Frontend won't start
- Check if port 5173 is available
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`

### "Failed to create issue" error
- Ensure you're logged in (check browser console for authToken)
- Verify backend is running on port 5000
- Check browser console for detailed error messages
- Ensure priority values are: low, medium, high, or urgent

### Images not showing
- Images are stored as base64 in MongoDB
- Check if media array is populated in issue documents
- Verify base64 strings start with `data:image/`

### Location not auto-detecting
- Allow location permissions in browser
- Check browser console for geolocation errors
- Ensure you're using HTTPS or localhost
- Try manual entry as fallback

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Jaya Sravani** - [@jayasravani05](https://github.com/jayasravani05)

## 🙏 Acknowledgments

- Nominatim API for reverse geocoding
- BigDataCloud for location services
- All contributors and testers

## 📞 Support

For support and queries:
- Open an issue on [GitHub](https://github.com/jayasravani05/Civicgaurd/issues)
- Star the repo if you find it useful! ⭐

## 🔄 Version History

### v1.0.0 (Current)
- Initial release
- Core issue reporting functionality
- User authentication and profiles
- Location auto-detection with PIN codes
- Image upload with base64 storage
- Real-time dashboard updates
- Community engagement features
- Emergency SOS features
- Women safety features

---

**Made with ❤️ for building better communities**
