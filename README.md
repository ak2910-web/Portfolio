# Resume Shortlisting System

A comprehensive resume shortlisting system with a beautiful UI and robust backend. This system helps recruiters and HR professionals efficiently manage job postings, upload and parse resumes, and automatically shortlist candidates based on job requirements.

## Features

### 🎯 Core Functionality
- **Job Management**: Create, edit, and manage job postings
- **Resume Upload**: Support for PDF, DOC, DOCX, and TXT files
- **Resume Parsing**: Automatic text extraction and skill identification
- **Auto-Shortlisting**: AI-powered candidate scoring and ranking
- **Manual Review**: Review and manually shortlist candidates
- **Analytics Dashboard**: Comprehensive statistics and insights

### 🎨 User Interface
- **Modern Design**: Clean, responsive UI built with React and Tailwind CSS
- **Intuitive Navigation**: Easy-to-use interface for all user types
- **Real-time Updates**: Live data updates and notifications
- **Mobile Responsive**: Works seamlessly on all devices

### 🔧 Technical Features
- **Secure Authentication**: JWT-based authentication system
- **File Processing**: Advanced resume parsing and text extraction
- **Database Management**: SQLite database with proper indexing
- **API Architecture**: RESTful API with proper error handling
- **Rate Limiting**: Built-in security and performance optimization

## Tech Stack

### Frontend
- **React 18**: Modern React with hooks and context
- **Tailwind CSS**: Utility-first CSS framework
- **React Router**: Client-side routing
- **Axios**: HTTP client for API calls
- **Lucide React**: Beautiful icon library
- **React Hot Toast**: Notification system

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web framework
- **SQLite**: Lightweight database
- **Multer**: File upload handling
- **PDF-Parse**: PDF text extraction
- **Mammoth**: DOCX text extraction
- **JWT**: Authentication tokens
- **Bcrypt**: Password hashing

## Installation

### Prerequisites
- Node.js (v16 or higher)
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

3. **Start the development servers**
   ```bash
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

### Manual Setup

#### Backend Setup
```bash
cd server
npm install
npm run dev
```

#### Frontend Setup
```bash
cd client
npm install
npm start
```

## Usage

### Getting Started

1. **Register an Account**
   - Visit the registration page
   - Create your recruiter account
   - Or use demo credentials: `demo@example.com` / `demo123`

2. **Create a Job Posting**
   - Navigate to the Jobs section
   - Click "Create Job"
   - Fill in job details and requirements

3. **Upload Resumes**
   - Go to the Resumes section
   - Upload candidate resumes (PDF, DOC, DOCX, TXT)
   - Assign resumes to specific jobs

4. **Shortlist Candidates**
   - Use the auto-shortlist feature for quick screening
   - Manually review and adjust candidate status
   - Track shortlisting progress and statistics

### Demo Credentials
- **Email**: demo@example.com
- **Password**: demo123

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Jobs
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs` - Create job
- `GET /api/jobs/:id` - Get job details
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job
- `GET /api/jobs/:id/stats` - Get job statistics

### Resumes
- `POST /api/resumes/upload` - Upload resume
- `GET /api/resumes` - Get all resumes
- `GET /api/resumes/:id` - Get resume details
- `PATCH /api/resumes/:id/status` - Update resume status
- `DELETE /api/resumes/:id` - Delete resume

### Shortlisting
- `POST /api/shortlist/auto-shortlist/:jobId` - Auto-shortlist candidates
- `GET /api/shortlist/job/:jobId` - Get shortlisted candidates
- `PATCH /api/shortlist/:id/status` - Update shortlist status
- `GET /api/shortlist/stats/:jobId` - Get shortlist statistics

## Configuration

### Environment Variables

Create a `.env` file in the server directory:

```env
NODE_ENV=development
PORT=5000
JWT_SECRET=your-super-secret-jwt-key
CLIENT_URL=http://localhost:3000
```

### Database

The system uses SQLite for development. The database file is automatically created at `server/database/resume_shortlisting.db`.

For production, consider migrating to PostgreSQL or MySQL.

## Features in Detail

### Resume Parsing
- **Text Extraction**: Supports multiple file formats
- **Skill Detection**: Automatically identifies technical and soft skills
- **Experience Calculation**: Estimates years of experience
- **Contact Information**: Extracts email and phone numbers
- **Education Detection**: Identifies educational background

### Auto-Shortlisting Algorithm
- **Skill Matching**: Compares resume skills with job requirements
- **Experience Scoring**: Evaluates experience against job requirements
- **Education Matching**: Considers educational requirements
- **Contact Completeness**: Rewards complete contact information
- **Configurable Thresholds**: Adjustable scoring parameters

### Dashboard Analytics
- **Job Statistics**: Total jobs, active positions, applications
- **Resume Metrics**: Upload counts, processing status
- **Shortlisting Data**: Candidate counts, success rates
- **Performance Insights**: Average scores, trends

## Development

### Project Structure
```
resume-shortlisting-system/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   ├── pages/         # Page components
│   │   └── App.js         # Main app component
│   └── package.json
├── server/                 # Node.js backend
│   ├── routes/            # API routes
│   ├── middleware/        # Custom middleware
│   ├── database/          # Database setup
│   └── index.js           # Server entry point
└── package.json           # Root package.json
```

### Adding New Features

1. **Backend**: Add new routes in `server/routes/`
2. **Frontend**: Create components in `client/src/components/`
3. **Database**: Update schema in `server/database/init.js`
4. **API Integration**: Use Axios in React components

### Testing

```bash
# Run backend tests
cd server
npm test

# Run frontend tests
cd client
npm test
```

## Deployment

### Production Build

```bash
# Build frontend
cd client
npm run build

# Start production server
cd server
npm start
```

### Environment Setup

1. Set `NODE_ENV=production`
2. Configure proper JWT secret
3. Set up production database
4. Configure CORS for production domain

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## Roadmap

### Planned Features
- [ ] Advanced resume parsing with AI
- [ ] Email integration for notifications
- [ ] Candidate communication tools
- [ ] Advanced analytics and reporting
- [ ] Multi-language support
- [ ] API rate limiting improvements
- [ ] Database migration tools
- [ ] Docker containerization

### Performance Improvements
- [ ] Resume parsing optimization
- [ ] Database query optimization
- [ ] Caching implementation
- [ ] File storage optimization

---

Built with ❤️ for modern recruitment needs.