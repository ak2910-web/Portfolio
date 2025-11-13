# Resume Shortlisting System

A comprehensive AI-powered resume shortlisting system built with React and Node.js that helps recruiters efficiently evaluate and shortlist candidates.

## 🚀 Features

### Core Functionality
- **Resume Upload & Parsing**: Upload PDF, DOC, DOCX, and TXT files
- **AI-Powered Analysis**: Automatically extract skills, experience, education, and other key information
- **Smart Scoring**: AI-driven candidate scoring based on multiple criteria
- **Job Management**: Create and manage job postings with specific requirements
- **Shortlisting**: Intelligent candidate shortlisting with customizable criteria
- **Search & Filter**: Advanced search and filtering capabilities

### User Interface
- **Modern Design**: Beautiful, responsive UI with smooth animations
- **Dashboard**: Comprehensive overview with statistics and recent activity
- **Candidate Management**: Detailed candidate profiles with notes and tags
- **Job Posting**: Easy job creation and management
- **Shortlist Review**: Side-by-side candidate comparison
- **Mobile Responsive**: Works perfectly on all devices

### Backend Features
- **RESTful API**: Well-structured API endpoints
- **Authentication**: JWT-based secure authentication
- **File Processing**: Robust file upload and processing
- **Database**: MongoDB with optimized schemas
- **Security**: Rate limiting, input validation, and security headers
- **Error Handling**: Comprehensive error handling and logging

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **React Router** - Client-side routing
- **Styled Components** - CSS-in-JS styling
- **Framer Motion** - Smooth animations
- **React Query** - Data fetching and caching
- **Axios** - HTTP client
- **React Hot Toast** - Notifications

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Multer** - File uploads
- **PDF-Parse** - PDF processing
- **Mammoth** - Word document processing
- **Natural** - NLP processing

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Quick Start

1. **Clone the repository**
   ```bash
      git clone <repository-url>
         cd resume-shortlisting-system
            ```
            
            2. **Install dependencies**
               ```bash
                  npm run install-all
                     ```
                     
                     3. **Set up environment variables**
                        ```bash
                           cp server/.env.example server/.env
                              ```
                                 
                                    Edit `server/.env` with your configuration:
                                       ```env
                                          NODE_ENV=development
                                             PORT=5000
                                                MONGODB_URI=mongodb://localhost:27017/resume-shortlisting
                                                   JWT_SECRET=your-super-secret-jwt-key-here
                                                      CLIENT_URL=http://localhost:3000
                                                         UPLOAD_DIR=uploads
                                                            MAX_FILE_SIZE=10485760
                                                               ```
                                                               
                                                               4. **Start the development servers**
                                                                  ```bash
                                                                     npm run dev
                                                                        ```
                                                                        
                                                                           This will start both the backend (port 5000) and frontend (port 3000) servers.
                                                                           
                                                                           ### Manual Setup
                                                                           
                                                                           If you prefer to set up each part separately:

1. **Backend Setup**
   ```bash
   cd server
   npm install
   npm run dev
   ```

2. **Frontend Setup**
   ```bash
   cd client
   npm install
   npm start
   ```

## 🗄️ Database Setup

The application uses MongoDB. Make sure MongoDB is running on your system:

```bash
# Start MongoDB (if installed locally)
mongod

# Or use MongoDB Atlas for cloud database
```

The application will automatically create the necessary collections when you first run it.

## 📁 Project Structure

```
resume-shortlisting-system/
├── client/                 # React frontend
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   ├── pages/         # Page components
│   │   ├── styles/        # Global styles
│   │   └── App.js         # Main app component
│   └── package.json
├── server/                # Node.js backend
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── utils/            # Utility functions
│   ├── uploads/          # File uploads directory
│   └── index.js          # Server entry point
├── package.json          # Root package.json
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Candidates
- `GET /api/candidates` - Get all candidates
- `GET /api/candidates/:id` - Get candidate by ID
- `PATCH /api/candidates/:id/status` - Update candidate status
- `POST /api/candidates/:id/notes` - Add note to candidate
- `GET /api/candidates/stats/overview` - Get candidate statistics

### Jobs
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs` - Create new job
- `PUT /api/jobs/:id` - Update job
- `GET /api/jobs/:id/applications` - Get job applications
- `GET /api/jobs/:id/stats` - Get job statistics

### File Upload
- `POST /api/upload/resume` - Upload single resume
- `POST /api/upload/resumes` - Bulk upload resumes

### Shortlisting
- `POST /api/shortlist/job/:jobId` - Shortlist candidates for job
- `GET /api/shortlist/job/:jobId` - Get shortlisted candidates
- `POST /api/shortlist/auto/:jobId` - Auto-shortlist candidates
- `GET /api/shortlist/analytics/:jobId` - Get shortlisting analytics

## 🎯 Usage

### Getting Started

1. **Register/Login**: Create an account or login with existing credentials
2. **Create Job**: Set up job postings with requirements and criteria
3. **Upload Resumes**: Upload candidate resumes (PDF, DOC, DOCX, TXT)
4. **Review Candidates**: View parsed data, scores, and candidate details
5. **Shortlist**: Use AI-powered shortlisting or manual selection
6. **Manage**: Add notes, tags, and track candidate progress

### Key Features

- **Resume Parsing**: Automatically extracts skills, experience, education, and more
- **Smart Scoring**: AI calculates scores based on skills, experience, education, and keywords
- **Bulk Operations**: Upload multiple resumes at once
- **Advanced Search**: Search by name, skills, or other criteria
- **Notes & Tags**: Add personal notes and tags to candidates
- **Analytics**: View statistics and insights about your recruitment process

## 🔒 Security

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting to prevent abuse
- Input validation and sanitization
- File type validation
- CORS protection
- Security headers with Helmet

## 🚀 Deployment

### Environment Variables

Make sure to set the following environment variables in production:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-secure-jwt-secret
CLIENT_URL=your-frontend-url
UPLOAD_DIR=uploads
MAX_FILE_SIZE=10485760
```

### Build for Production

```bash
# Build frontend
cd client
npm run build

# Start production server
cd ../server
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the existing issues on GitHub
2. Create a new issue with detailed information
3. Contact the development team

## 🔮 Future Enhancements

- [ ] Advanced AI/ML models for better candidate matching
- [ ] Integration with job boards (LinkedIn, Indeed)
- [ ] Video interview scheduling
- [ ] Advanced analytics and reporting
- [ ] Team collaboration features
- [ ] Mobile app
- [ ] API for third-party integrations

---

**Built with ❤️ for modern recruitment teams**M y   n a m e   i s   S a q l a i n  
 