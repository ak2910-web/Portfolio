const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function testSystem() {
  console.log('🧪 Testing Resume Shortlisting System...\n');

  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get(`${BASE_URL}/api/health`);
    console.log('✅ Health check passed:', healthResponse.data.status);

    // Test registration
    console.log('\n2. Testing user registration...');
    const registerResponse = await axios.post(`${BASE_URL}/api/auth/register`, {
      name: 'Test User',
      email: 'test@example.com',
      password: 'test123',
      role: 'recruiter'
    });
    console.log('✅ Registration successful:', registerResponse.data.message);

    // Test login
    console.log('\n3. Testing user login...');
    const loginResponse = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: 'test@example.com',
      password: 'test123'
    });
    console.log('✅ Login successful:', loginResponse.data.message);
    const token = loginResponse.data.token;

    // Test job creation
    console.log('\n4. Testing job creation...');
    const jobResponse = await axios.post(`${BASE_URL}/api/jobs`, {
      title: 'Software Engineer',
      description: 'We are looking for a skilled software engineer...',
      requirements: 'JavaScript, React, Node.js, 3+ years experience',
      location: 'Remote',
      salary_range: '$80,000 - $120,000',
      company: 'Tech Corp'
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Job creation successful:', jobResponse.data.message);
    const jobId = jobResponse.data.jobId;

    // Test job retrieval
    console.log('\n5. Testing job retrieval...');
    const jobsResponse = await axios.get(`${BASE_URL}/api/jobs`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Jobs retrieved:', jobsResponse.data.jobs.length, 'jobs found');

    // Test resume upload (simulated)
    console.log('\n6. Testing resume upload...');
    const FormData = require('form-data');
    const fs = require('fs');
    
    // Create a simple test resume file
    const testResumeContent = `
John Doe
Software Engineer
Email: john.doe@email.com
Phone: (555) 123-4567

Experience:
- 5 years of JavaScript development
- 3 years of React experience
- 2 years of Node.js development
- Experience with MongoDB and SQL

Skills:
JavaScript, React, Node.js, MongoDB, SQL, Git, Agile

Education:
Bachelor of Computer Science, University of Technology
    `;
    
    fs.writeFileSync('test-resume.txt', testResumeContent);
    
    const formData = new FormData();
    formData.append('resume', fs.createReadStream('test-resume.txt'));
    formData.append('jobId', jobId);

    const uploadResponse = await axios.post(`${BASE_URL}/api/resumes/upload`, formData, {
      headers: {
        ...formData.getHeaders(),
        Authorization: `Bearer ${token}`
      }
    });
    console.log('✅ Resume upload successful:', uploadResponse.data.message);

    // Test resume retrieval
    console.log('\n7. Testing resume retrieval...');
    const resumesResponse = await axios.get(`${BASE_URL}/api/resumes`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Resumes retrieved:', resumesResponse.data.resumes.length, 'resumes found');

    // Test auto-shortlisting
    console.log('\n8. Testing auto-shortlisting...');
    const shortlistResponse = await axios.post(`${BASE_URL}/api/shortlist/auto-shortlist/${jobId}`, {
      threshold: 70
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Auto-shortlisting successful:', shortlistResponse.data.message);

    // Test shortlist retrieval
    console.log('\n9. Testing shortlist retrieval...');
    const shortlistDataResponse = await axios.get(`${BASE_URL}/api/shortlist/job/${jobId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Shortlist retrieved:', shortlistDataResponse.data.shortlisted.length, 'candidates shortlisted');

    // Clean up test file
    fs.unlinkSync('test-resume.txt');

    console.log('\n🎉 All tests passed! The system is working correctly.');
    console.log('\nYou can now:');
    console.log('- Visit http://localhost:3000 to access the frontend');
    console.log('- Use email: test@example.com, password: test123 to login');
    console.log('- Or use the demo credentials: demo@example.com, password: demo123');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data?.error || error.message);
    console.log('\nMake sure the server is running on port 5000');
    console.log('Run: npm run dev');
  }
}

// Check if server is running
axios.get(`${BASE_URL}/api/health`)
  .then(() => testSystem())
  .catch(() => {
    console.log('❌ Server is not running. Please start the server first:');
    console.log('Run: npm run dev');
    console.log('Or: ./start.sh');
  });