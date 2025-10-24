const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function createDemoData() {
  console.log('🎭 Creating demo data...\n');

  try {
    // Register demo user
    console.log('Creating demo user...');
    await axios.post(`${BASE_URL}/api/auth/register`, {
      name: 'Demo User',
      email: 'demo@example.com',
      password: 'demo123',
      role: 'recruiter'
    });
    console.log('✅ Demo user created');

    // Login to get token
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'demo@example.com',
      password: 'demo123'
    });
    const token = loginResponse.data.token;

    // Create sample jobs
    const jobs = [
      {
        title: 'Senior Software Engineer',
        description: 'We are looking for an experienced software engineer to join our team. You will be responsible for developing and maintaining our web applications using modern technologies.',
        requirements: 'JavaScript, React, Node.js, 5+ years experience, Bachelor degree in Computer Science',
        location: 'San Francisco, CA',
        salary_range: '$120,000 - $160,000',
        company: 'TechCorp Inc'
      },
      {
        title: 'Frontend Developer',
        description: 'Join our frontend team to build beautiful and responsive user interfaces. You will work with React, TypeScript, and modern CSS frameworks.',
        requirements: 'React, TypeScript, CSS, HTML, 3+ years experience, Portfolio required',
        location: 'Remote',
        salary_range: '$80,000 - $110,000',
        company: 'WebSolutions Ltd'
      },
      {
        title: 'Full Stack Developer',
        description: 'We need a versatile developer who can work on both frontend and backend. You will be involved in the entire development lifecycle.',
        requirements: 'JavaScript, Python, React, Django, SQL, 4+ years experience',
        location: 'New York, NY',
        salary_range: '$100,000 - $140,000',
        company: 'StartupXYZ'
      }
    ];

    console.log('Creating sample jobs...');
    for (const job of jobs) {
      await axios.post(`${BASE_URL}/api/jobs`, job, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
    console.log('✅ Sample jobs created');

    // Create sample resumes
    const resumes = [
      {
        name: 'John Smith - Software Engineer.pdf',
        content: `
John Smith
Senior Software Engineer
Email: john.smith@email.com
Phone: (555) 123-4567

EXPERIENCE:
- 6 years of software development experience
- 4 years with JavaScript and React
- 3 years with Node.js and Express
- Experience with MongoDB and PostgreSQL
- Led a team of 3 developers

SKILLS:
JavaScript, React, Node.js, MongoDB, PostgreSQL, Git, Agile, Leadership

EDUCATION:
Bachelor of Computer Science, Stanford University
        `
      },
      {
        name: 'Sarah Johnson - Frontend Developer.pdf',
        content: `
Sarah Johnson
Frontend Developer
Email: sarah.johnson@email.com
Phone: (555) 987-6543

EXPERIENCE:
- 4 years of frontend development
- Expert in React and TypeScript
- Experience with CSS frameworks (Tailwind, Bootstrap)
- Mobile-first responsive design
- Performance optimization specialist

SKILLS:
React, TypeScript, CSS, HTML, JavaScript, Webpack, Git, UI/UX

EDUCATION:
Bachelor of Design, Art Institute
        `
      },
      {
        name: 'Mike Chen - Full Stack Developer.pdf',
        content: `
Mike Chen
Full Stack Developer
Email: mike.chen@email.com
Phone: (555) 456-7890

EXPERIENCE:
- 5 years of full-stack development
- 3 years with Python and Django
- 2 years with React and JavaScript
- Database design and optimization
- API development and integration

SKILLS:
Python, Django, JavaScript, React, SQL, PostgreSQL, Git, REST APIs

EDUCATION:
Master of Computer Science, MIT
        `
      }
    ];

    console.log('Creating sample resumes...');
    const FormData = require('form-data');
    const fs = require('fs');

    for (let i = 0; i < resumes.length; i++) {
      const resume = resumes[i];
      const fileName = `demo-resume-${i + 1}.txt`;
      
      // Write resume content to file
      fs.writeFileSync(fileName, resume.content);
      
      // Upload resume
      const formData = new FormData();
      formData.append('resume', fs.createReadStream(fileName));
      formData.append('jobId', i + 1); // Assign to different jobs

      await axios.post(`${BASE_URL}/api/resumes/upload`, formData, {
        headers: {
          ...formData.getHeaders(),
          Authorization: `Bearer ${token}`
        }
      });

      // Clean up file
      fs.unlinkSync(fileName);
    }
    console.log('✅ Sample resumes created');

    // Run auto-shortlisting on all jobs
    console.log('Running auto-shortlisting...');
    for (let i = 1; i <= jobs.length; i++) {
      await axios.post(`${BASE_URL}/api/shortlist/auto-shortlist/${i}`, {
        threshold: 70
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
    console.log('✅ Auto-shortlisting completed');

    console.log('\n🎉 Demo data created successfully!');
    console.log('\nYou can now:');
    console.log('- Login with demo@example.com / demo123');
    console.log('- View 3 sample job postings');
    console.log('- See 3 sample resumes with scores');
    console.log('- Explore the shortlisting features');

  } catch (error) {
    console.error('❌ Error creating demo data:', error.response?.data?.error || error.message);
  }
}

// Check if server is running
axios.get(`${BASE_URL}/api/health`)
  .then(() => createDemoData())
  .catch(() => {
    console.log('❌ Server is not running. Please start the server first:');
    console.log('Run: npm run dev');
  });