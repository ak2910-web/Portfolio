# ResumeAI - Intelligent Resume Shortlisting System

A comprehensive full-stack application for intelligent resume shortlisting with AI-powered matching, beautiful UI, and robust backend functionality.

## 🚀 Features

### Frontend (React)
- **Modern UI/UX**: Beautiful, responsive design with Tailwind CSS and Framer Motion
- **Authentication**: Secure login/register system with JWT tokens
- **Dashboard**: Comprehensive overview with statistics and quick actions
- **Resume Management**: Upload, parse, and manage resumes with drag-and-drop
- **Job Management**: Create, edit, and manage job postings
- **Smart Shortlisting**: AI-powered candidate matching and auto-shortlisting
- **Profile Management**: User profile and account settings

### Backend (Node.js/Express)
- **RESTful API**: Well-structured API endpoints with proper error handling
- **Database**: MongoDB with Mongoose ODM
- **File Upload**: Multer for handling resume file uploads
- **Resume Parsing**: Advanced parsing for PDF, DOC, DOCX, and TXT files
- **AI Matching**: Intelligent matching algorithm with scoring system
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **Security**: Helmet, CORS, rate limiting, and input validation

### AI-Powered Features
- **Resume Parsing**: Extract personal info, experience, skills, education
- **Smart Matching**: Multi-factor scoring algorithm
- **Skills Matching**: Advanced skills comparison with similarity detection
- **Experience Matching**: Years of experience and level matching
- **Education Matching**: Degree and institution matching
- **Location Matching**: Geographic and remote work consideration
- **Keyword Matching**: Content-based matching with TF-IDF

## 🛠️ Tech Stack

### Frontend
- React 18
- React Router DOM
- React Query
- Tailwind CSS
- Framer Motion
- React Dropzone
- React Toastify
- Lucide React
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Bcrypt
- Multer
- PDF-Parse
- Mammoth
- Natural (NLP)
- Helmet
- CORS
- Express Rate Limit

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- npm or yarn

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd resume-shortlisting-system
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

3. **Environment Setup**
   ```bash
   # Copy environment file
   cp server/.env.example server/.env
   
   # Edit server/.env with your configuration
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/resume-shortlisting
   JWT_SECRET=your-super-secret-jwt-key-here
   CLIENT_URL=http://localhost:3000
   ```

4. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running on your system
   mongod
   ```

5. **Start the application**
   ```bash
   # Development mode (runs both frontend and backend)
   npm run dev
   
   # Or run separately:
   # Backend only
   npm run server
   
   # Frontend only
   npm run client
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🎯 Usage

### Getting Started
1. **Register**: Create a new account or login
2. **Upload Resumes**: Drag and drop resume files (PDF, DOC, DOCX, TXT)
3. **Create Jobs**: Add job postings with requirements and skills
4. **Auto-Shortlist**: Use AI to automatically shortlist candidates
5. **Review**: Review shortlisted candidates with match scores and details
6. **Manage**: Update candidate status and add notes

### Key Features

#### Resume Upload
- Supports multiple file formats
- Automatic parsing and data extraction
- Skills and experience detection
- Real-time processing status

#### Job Management
- Detailed job descriptions
- Skills and experience requirements
- Salary ranges and location
- Status management (active/paused/closed)

#### Smart Shortlisting
- AI-powered matching algorithm
- Multi-factor scoring (skills, experience, education, location)
- Configurable minimum scores
- Detailed match explanations

#### Dashboard
- Overview statistics
- Recent activity
- Quick actions
- Performance metrics

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Resumes
- `POST /api/resumes/upload` - Upload resume
- `GET /api/resumes` - Get all resumes
- `GET /api/resumes/:id` - Get single resume
- `PATCH /api/resumes/:id/status` - Update resume status
- `DELETE /api/resumes/:id` - Delete resume
- `GET /api/resumes/stats/overview` - Get resume statistics

### Jobs
- `POST /api/jobs` - Create job
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/:id` - Get single job
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job
- `GET /api/jobs/stats/overview` - Get job statistics

### Shortlist
- `POST /api/shortlist/job/:jobId` - Shortlist resumes for job
- `POST /api/shortlist/job/:jobId/auto` - Auto-shortlist
- `GET /api/shortlist/job/:jobId` - Get shortlisted resumes
- `PATCH /api/shortlist/:id/status` - Update shortlist status
- `GET /api/shortlist/stats/job/:jobId` - Get shortlist statistics

## 🎨 UI Components

### Pages
- **Login/Register**: Authentication forms with validation
- **Dashboard**: Overview with statistics and quick actions
- **Resumes**: Upload and manage resumes with drag-and-drop
- **Jobs**: Create and manage job postings
- **Shortlist**: Review and manage shortlisted candidates
- **Profile**: User profile and account settings

### Components
- **Layout**: Responsive sidebar navigation
- **ProtectedRoute**: Authentication guard
- **FileUpload**: Drag-and-drop file upload
- **StatusBadge**: Status indicators
- **Modal**: Reusable modal components
- **Form**: Form components with validation

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- CORS configuration
- Rate limiting
- Helmet security headers
- File type validation
- File size limits

## 📊 Performance

- React Query for efficient data fetching
- Optimistic updates
- Lazy loading
- Image optimization
- Code splitting
- Caching strategies

## 🚀 Deployment

### Environment Variables
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-mongodb-uri
JWT_SECRET=your-production-jwt-secret
CLIENT_URL=https://your-frontend-url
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
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.

## 🔮 Future Enhancements

- Advanced AI/ML models for better matching
- Video resume support
- Interview scheduling
- Email notifications
- Advanced analytics and reporting
- Multi-language support
- Mobile app
- Integration with job boards
- Advanced search and filtering
- Bulk operations