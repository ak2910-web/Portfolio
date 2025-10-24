# Resume Shortlisting System

A modern, AI-powered resume shortlisting system built with React and Node.js. This application helps HR professionals and recruiters efficiently manage, analyze, and shortlist candidate resumes with a beautiful, intuitive interface.

## 🚀 Features

### Frontend (React)
- **Modern UI/UX**: Beautiful, responsive design with smooth animations
- **Authentication**: Secure login and registration system
- **Dashboard**: Comprehensive overview with statistics and quick actions
- **Resume Management**: Upload, parse, and manage candidate resumes
- **Candidate Profiles**: Detailed candidate information with skills extraction
- **Job Management**: Create and manage job postings
- **Search & Filter**: Advanced search and filtering capabilities
- **Real-time Updates**: Live status updates and notifications

### Backend (Node.js/Express)
- **RESTful API**: Well-structured API endpoints
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **File Upload**: Secure resume upload with multer
- **Resume Parsing**: AI-powered extraction of skills, experience, and education
- **Database**: MongoDB with Mongoose ODM
- **Security**: Helmet, CORS, rate limiting, and input validation
- **Error Handling**: Comprehensive error handling and logging

### Resume Parsing Features
- **Multi-format Support**: PDF, DOC, and DOCX files
- **Skills Extraction**: Automatic identification of technical and soft skills
- **Experience Parsing**: Work history and duration extraction
- **Education Details**: Academic background extraction
- **Summary Generation**: Key highlights and summary extraction

## 🛠️ Technology Stack

### Frontend
- React 18
- React Router DOM
- Styled Components
- Framer Motion
- React Dropzone
- Axios
- React Hot Toast
- React Icons

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Bcrypt
- Multer
- PDF-Parse
- Mammoth (for Word documents)
- Joi (validation)
- Helmet (security)
- CORS
- Express Rate Limit

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd resume-shortlisting-system
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install server dependencies
   cd server
   npm install
   
   # Install client dependencies
   cd ../client
   npm install
   ```

3. **Environment Configuration**
   
   Create a `.env` file in the `server` directory:
   ```env
   NODE_ENV=development
   PORT=5000
   CLIENT_URL=http://localhost:3000
   MONGODB_URI=mongodb://localhost:27017/resume-shortlisting
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   # For local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud)
   # Update MONGODB_URI in .env file
   ```

5. **Run the application**
   
   From the root directory:
   ```bash
   # Start both frontend and backend
   npm run dev
   
   # Or start individually:
   # Backend only
   npm run server
   
   # Frontend only
   npm run client
   ```

6. **Access the application**
   
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/api/health

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Resumes
- `POST /api/resumes/upload` - Upload and parse resume
- `GET /api/resumes` - Get all resumes with filtering
- `GET /api/resumes/:id` - Get single resume
- `PUT /api/resumes/:id/status` - Update resume status
- `PUT /api/resumes/:id/rating` - Update resume rating
- `POST /api/resumes/:id/notes` - Add note to resume
- `DELETE /api/resumes/:id` - Delete resume

### Candidates
- `GET /api/candidates/stats` - Get candidate statistics
- `GET /api/candidates/search` - Search candidates

### Jobs
- `POST /api/jobs` - Create job posting
- `GET /api/jobs` - Get all jobs
- `GET /api/jobs/:id` - Get single job
- `PUT /api/jobs/:id` - Update job
- `POST /api/jobs/:id/candidates` - Add candidate to job
- `DELETE /api/jobs/:id` - Delete job

## 🎯 Usage

### Getting Started
1. **Register/Login**: Create an account or login with existing credentials
2. **Upload Resumes**: Use the upload feature to add candidate resumes
3. **Review Candidates**: Browse through parsed candidate profiles
4. **Shortlist**: Mark candidates as shortlisted, rejected, or hired
5. **Manage Jobs**: Create job postings and associate candidates
6. **Track Progress**: Monitor statistics and activity on the dashboard

### Resume Upload Process
1. Click "Upload Resume" button
2. Fill in candidate details (name, email, phone, job position)
3. Drag and drop or select resume file (PDF, DOC, DOCX)
4. System automatically parses and extracts information
5. Review and edit extracted data if needed
6. Save candidate profile

### Candidate Management
- **Search**: Use the search bar to find specific candidates
- **Filter**: Filter by status (new, reviewed, shortlisted, etc.)
- **Rate**: Give candidates star ratings (1-5 stars)
- **Notes**: Add internal notes for each candidate
- **Status Updates**: Change candidate status as they progress

## 🔒 Security Features

- **Password Hashing**: Bcrypt with salt rounds
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Joi schema validation
- **Rate Limiting**: API rate limiting to prevent abuse
- **CORS Protection**: Configured CORS policies
- **Helmet Security**: Security headers and protection
- **File Upload Security**: File type and size validation

## 📱 Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones
- Various screen sizes

## 🚀 Deployment

### Frontend Deployment (Netlify/Vercel)
1. Build the React app: `npm run build`
2. Deploy the `client/build` folder
3. Update API URLs in production

### Backend Deployment (Heroku/Railway/DigitalOcean)
1. Set environment variables
2. Deploy the `server` folder
3. Ensure MongoDB connection

### Database
- Use MongoDB Atlas for cloud database
- Or deploy MongoDB on your preferred cloud provider

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## 🔮 Future Enhancements

- **AI-Powered Matching**: Advanced candidate-job matching algorithms
- **Interview Scheduling**: Built-in calendar and scheduling system
- **Email Integration**: Automated email notifications and communications
- **Advanced Analytics**: Detailed reporting and analytics dashboard
- **Team Collaboration**: Multi-user support with role-based permissions
- **API Integrations**: LinkedIn, Indeed, and other job board integrations
- **Mobile App**: Native mobile application
- **Video Interviews**: Integrated video interview capabilities

---

Built with ❤️ using modern web technologies for efficient recruitment management.