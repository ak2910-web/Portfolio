import React, { useRef, useState, useEffect } from 'react';
import styled from 'styled-components';
import { Users, Search, Filter, Plus, Download, Upload } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

const fetchJobs = async (token) => {
  try {
    const response = await axios.get('/api/jobs', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching jobs:', error);
    return [];
  }
};

// Analysis results modal component
const AnalysisModal = ({ analysis, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center p-4">
    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
      <h3 className="text-lg font-bold mb-4">Resume Analysis Results</h3>
      <div className="space-y-4">
        <div>
          <p className="font-medium">Overall Match: {analysis.overallMatch}%</p>
          <div className="w-full bg-gray-200 rounded h-2 mt-2">
            <div 
              className="bg-indigo-600 h-2 rounded" 
              style={{ width: `${analysis.overallMatch}%` }}
            />
          </div>
        </div>

        <div>
          <h4 className="font-medium mb-2">Skills Match:</h4>
          <p>{analysis.details.skills.matchedSkills.join(', ')}</p>
          <p className="text-sm text-gray-600 mt-1">
            Matched {analysis.details.skills.matchPercentage}% of required skills
          </p>
        </div>

        {analysis.analysis.strengths.length > 0 && (
          <div>
            <h4 className="font-medium mb-2">Strengths:</h4>
            <ul className="list-disc pl-4 space-y-1">
              {analysis.analysis.strengths.map((strength, i) => (
                <li key={i}>{strength}</li>
              ))}
            </ul>
          </div>
        )}

        {analysis.analysis.gaps.length > 0 && (
          <div>
            <h4 className="font-medium mb-2">Areas for Improvement:</h4>
            <ul className="list-disc pl-4 space-y-1">
              {analysis.analysis.gaps.map((gap, i) => (
                <li key={i}>{gap}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      
      <button
        onClick={onClose}
        className="mt-6 w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors"
      >
        Close
      </button>
    </div>
  </div>
);

const CandidatesContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const UploadForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 2rem;
  padding: 2rem;
  border: 2px dashed #e2e8f0;
  border-radius: 1rem;
  background-color: #f8fafc;
  
  &.dragging {
    border-color: #667eea;
    background-color: #f0f5ff;
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
`;

const SearchBar = styled.div`
  display: flex;
  gap: 1rem;
  flex: 1;
  min-width: 300px;
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const JobSelect = styled.select`
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.75rem;
  font-size: 0.875rem;
  background-color: white;
  min-width: 200px;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
`;

const SearchContainer = styled.div`
  position: relative;
  flex: 1;
`;

const FilterButton = styled.button`
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.75rem;
  background: white;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  
  &:hover {
    border-color: #667eea;
    color: #667eea;
  }
`;

const ActionButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: opacity 0.2s;
  
  &:hover {
    opacity: 0.9;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;


const PlaceholderCard = styled.div`
  background: white;
  border-radius: 1rem;
  padding: 3rem;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
`;

const PlaceholderIcon = styled.div`
  width: 80px;
  height: 80px;
  background: #f1f5f9;
  border-radius: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  color: #94a3b8;
`;

const PlaceholderTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.5rem;
`;

const PlaceholderText = styled.p`
  color: #64748b;
  margin-bottom: 1.5rem;
`;

const Candidates = () => {
  const { token, isAuthenticated } = useAuth();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const handleChooseFile = () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to upload resumes');
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Basic client-side validation
    const allowed = ['application/pdf','text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type)) {
      toast.error('Invalid file type. Only PDF, DOC, DOCX and TXT allowed.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('name', '');
      formData.append('email', '');
      formData.append('phone', '');
      formData.append('jobId', '');
      formData.append('resume', file);

      const res = await axios.post('/api/upload/resume', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      toast.success(res.data?.message || 'Upload successful');
      // optionally do something with res.data.candidate
    } catch (err) {
      console.error('Upload error:', err.response || err.message || err);
      const msg = err?.response?.data?.message || 'Upload failed';
      toast.error(msg);
    } finally {
      setUploading(false);
      // clear input so same file can be reselected later
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <CandidatesContainer>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <Header>
        <Title>Candidates</Title>
        <SearchBar>
          <SearchContainer>
            <SearchIcon size={20} />
            <SearchInput placeholder="Search candidates..." />
          </SearchContainer>
          <FilterButton>
            <Filter size={20} />
            Filter
          </FilterButton>
        </SearchBar>
        <ActionButton onClick={handleChooseFile} disabled={uploading}>
          <Plus size={20} />
          {uploading ? 'Uploading...' : 'Upload Resume'}
        </ActionButton>
      </Header>

      <PlaceholderCard>
        <PlaceholderIcon>
          <Users size={40} />
        </PlaceholderIcon>
        <PlaceholderTitle>Candidates Management</PlaceholderTitle>
        <PlaceholderText>
          Upload and manage candidate resumes. View parsed data, scores, and shortlist the best candidates for your positions.
        </PlaceholderText>
        <ActionButton onClick={handleChooseFile} disabled={uploading}>
          <Download size={20} />
          {uploading ? 'Uploading...' : 'Upload First Resume'}
        </ActionButton>
      </PlaceholderCard>
    </CandidatesContainer>
  );
};

export default Candidates;