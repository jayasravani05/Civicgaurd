# CivicVoice Backend API

A comprehensive backend API for the CivicVoice civic engagement platform, built with Node.js, Express, TypeScript, and MongoDB.

## 🚀 Features

- **User Authentication & Authorization** - JWT-based auth with role-based access control
- **Issue Management** - CRUD operations for civic issues with voting and comments
- **Community Features** - Polls, discussions, and community engagement
- **Updates & Alerts** - Real-time notifications and civic updates
- **Safety Center** - Emergency SOS, women safety features, helpline numbers
- **Admin Dashboard** - Administrative controls and issue management
- **Real-time Communication** - Socket.IO for live updates
- **File Upload** - Support for images, videos, and documents
- **Location-based Services** - Geospatial queries and location filtering

## 🛠️ Technology Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time**: Socket.IO
- **File Upload**: Multer
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Rate Limiting

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts      # MongoDB connection
│   │   └── socket.ts        # Socket.IO configuration
│   ├── controllers/
│   │   └── authController.ts # Authentication logic
│   ├── middleware/
│   │   ├── auth.ts          # Authentication middleware
│   │   └── errorHandler.ts  # Error handling
│   ├── models/
│   │   ├── User.ts          # User data model
│   │   ├── Issue.ts         # Issue data model
│   │   ├── Community.ts     # Poll & Discussion models
│   │   └── Update.ts        # Updates & Alerts model
│   ├── routes/
│   │   ├── auth.ts          # Authentication routes
│   │   ├── users.ts         # User management
│   │   ├── issues.ts        # Issue management
│   │   ├── community.ts     # Community features
│   │   ├── updates.ts       # Updates & Alerts
│   │   ├── safety.ts        # Safety features
│   │   └── admin.ts         # Admin features
│   ├── utils/
│   │   └── fileUpload.ts    # File upload utilities
│   └── server.ts            # Main server file
├── uploads/                 # File upload directory
├── .env                     # Environment variables
├── .env.example            # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd civicvoice-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/civicvoice
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:5173
   ```

4. **Start MongoDB**
   - For local MongoDB: Start your MongoDB service
   - For MongoDB Atlas: Update MONGODB_URI with your connection string

5. **Run the development server**
   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:5000`

### Production Build

```bash
npm run build
npm start
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout user

### Issues
- `GET /api/issues` - Get all issues
- `POST /api/issues` - Create new issue
- `GET /api/issues/:id` - Get issue details
- `PUT /api/issues/:id` - Update issue
- `DELETE /api/issues/:id` - Delete issue
- `POST /api/issues/:id/vote` - Vote on issue
- `POST /api/issues/:id/comments` - Add comment

### Community
- `GET /api/community/polls` - Get community polls
- `POST /api/community/polls` - Create new poll
- `POST /api/community/polls/:id/vote` - Vote on poll
- `GET /api/community/discussions` - Get discussions
- `POST /api/community/discussions` - Create discussion
- `POST /api/community/discussions/:id/posts` - Add discussion post

### Updates & Alerts
- `GET /api/updates` - Get all updates
- `POST /api/updates` - Create new update (admin only)
- `POST /api/updates/:id/acknowledge` - Acknowledge update
- `POST /api/updates/:id/react` - React to update

### Safety
- `POST /api/safety/emergency-sos` - Trigger emergency SOS
- `GET /api/safety/helplines` - Get helpline numbers
- `POST /api/safety/women-safety/checkin` - Women safety check-in
- `POST /api/safety/share-location` - Share location

### Admin
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/issues` - Manage issues
- `PUT /api/admin/issues/:id/status` - Update issue status
- `GET /api/admin/users` - Manage users

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### User Roles
- `citizen` - Regular users who can report issues and participate in community
- `government_official` - Can respond to issues and create official updates
- `admin` - Full administrative access

## 🌐 Real-time Features

The API supports real-time communication via Socket.IO:

- **Issue Updates** - Live updates on issue status changes
- **Community Activity** - Real-time poll votes and discussion posts
- **Emergency Alerts** - Instant emergency notifications
- **Typing Indicators** - Live typing status in discussions

### Socket Events
- `join_issue` - Join issue room for updates
- `join_discussion` - Join discussion room
- `emergency_sos` - Emergency alert broadcast
- `typing_start/stop` - Typing indicators

## 📁 File Upload

The API supports file uploads for:
- **Images**: JPEG, PNG, GIF, WebP
- **Videos**: MP4, MPEG, QuickTime
- **Documents**: PDF, DOC, DOCX

Files are stored in the `uploads/` directory and organized by type.

## 🔒 Security Features

- **Rate Limiting** - Prevents API abuse
- **CORS** - Cross-origin resource sharing configuration
- **Helmet** - Security headers
- **Input Validation** - Request validation with express-validator
- **Password Hashing** - Bcrypt for secure password storage

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/civicvoice` |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRE` | JWT expiration time | `7d` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `MAX_FILE_SIZE` | Maximum file upload size | `5242880` (5MB) |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Commit your changes
6. Push to the branch
7. Create a Pull Request

## 📄 License

This project is licensed under the ISC License - see the package.json file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the API documentation at `/api/health` for server status