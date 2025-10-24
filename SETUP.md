# Quick Setup Guide

## 🚀 Get Started in 3 Steps

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Start the System
```bash
npm run dev
```

### 3. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## 🔑 Demo Credentials

### Option 1: Use Demo Account
- **Email**: demo@example.com
- **Password**: demo123

### Option 2: Create New Account
1. Go to http://localhost:3000/register
2. Fill in your details
3. Start using the system

## 🧪 Test the System

Run the automated test suite:
```bash
node test-system.js
```

## 📱 Features Overview

### For Recruiters
1. **Create Job Postings** - Define requirements and criteria
2. **Upload Resumes** - Support for PDF, DOC, DOCX, TXT files
3. **Auto-Shortlist** - AI-powered candidate scoring
4. **Manual Review** - Review and adjust candidate status
5. **Analytics** - Track performance and statistics

### System Capabilities
- ✅ Resume parsing and text extraction
- ✅ Skill matching and scoring
- ✅ Experience evaluation
- ✅ Contact information extraction
- ✅ Automated shortlisting algorithm
- ✅ Manual review and adjustment
- ✅ Comprehensive analytics dashboard
- ✅ User authentication and management
- ✅ File upload and management
- ✅ Responsive design for all devices

## 🛠️ Troubleshooting

### Common Issues

**Port already in use**
```bash
# Kill processes on ports 3000 and 5000
npx kill-port 3000 5000
```

**Dependencies not installed**
```bash
# Clean install
rm -rf node_modules client/node_modules server/node_modules
npm run install-all
```

**Database issues**
```bash
# Delete database file to reset
rm server/database/resume_shortlisting.db
npm run dev
```

### Getting Help

1. Check the console for error messages
2. Ensure all dependencies are installed
3. Verify ports 3000 and 5000 are available
4. Check the README.md for detailed documentation

## 🎯 Quick Start Workflow

1. **Login** with demo credentials
2. **Create a Job** - Go to Jobs → Create Job
3. **Upload Resumes** - Go to Resumes → Upload Resume
4. **Auto-Shortlist** - Go to Shortlist → Run Auto-Shortlist
5. **Review Candidates** - Adjust status and scores
6. **View Analytics** - Check dashboard for insights

## 📊 Sample Data

The system comes with sample data for testing:
- Pre-configured skills database
- Demo user account
- Sample job templates

## 🔧 Customization

### Adding New Skills
Edit `server/database/init.js` to add more skills to the database.

### Modifying Scoring Algorithm
Update the `calculateResumeScore` function in `server/routes/shortlist.js`.

### UI Customization
Modify `client/src/index.css` and component files for styling changes.

---

**Need more help?** Check the full README.md for detailed documentation.