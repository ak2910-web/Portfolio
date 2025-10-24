import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import { 
  FiUpload, 
  FiFileText, 
  FiSearch, 
  FiFilter,
  FiEye,
  FiEdit,
  FiTrash2,
  FiStar,
  FiDownload,
  FiPlus
} from 'react-icons/fi';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useDropzone } from 'react-dropzone';

const ResumesContainer = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
`;

const Controls = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
`;

const SearchContainer = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  background: white;
  border-radius: 0.75rem;
  padding: 0.5rem 1rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  min-width: 300px;
`;

const SearchInput = styled.input`
  border: none;
  outline: none;
  padding: 0.5rem;
  flex: 1;
  font-size: 0.9rem;
  color: #334155;

  &::placeholder {
    color: #94a3b8;
  }
`;

const FilterSelect = styled.select`
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.75rem;
  background: white;
  font-size: 0.9rem;
  cursor: pointer;
  min-width: 150px;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const UploadModal = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 2rem;
`;

const UploadCard = styled(Card)`
  width: 100%;
  max-width: 600px;
  padding: 2rem;
  max-height: 90vh;
  overflow-y: auto;
`;

const UploadTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 1.5rem 0;
  text-align: center;
`;

const Dropzone = styled.div`
  border: 2px dashed ${props => props.isDragActive ? '#667eea' : '#cbd5e1'};
  border-radius: 1rem;
  padding: 3rem 2rem;
  text-align: center;
  background: ${props => props.isDragActive ? '#f0f4ff' : '#f8fafc'};
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 2rem;

  &:hover {
    border-color: #667eea;
    background: #f0f4ff;
  }
`;

const DropzoneIcon = styled.div`
  font-size: 3rem;
  color: #667eea;
  margin-bottom: 1rem;
`;

const DropzoneText = styled.p`
  color: #64748b;
  margin: 0 0 0.5rem 0;
  font-size: 1.125rem;
  font-weight: 500;
`;

const DropzoneSubtext = styled.p`
  color: #94a3b8;
  margin: 0;
  font-size: 0.875rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-weight: 500;
  color: #374151;
  font-size: 0.875rem;
`;

const Input = styled.input`
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.75rem;
  font-size: 1rem;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &::placeholder {
    color: #94a3b8;
  }
`;

const ResumesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
`;

const ResumeCard = styled(Card)`
  padding: 1.5rem;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1);
  }
`;

const ResumeHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const ResumeInfo = styled.div`
  flex: 1;
`;

const ResumeName = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.25rem 0;
`;

const ResumeEmail = styled.p`
  color: #64748b;
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
`;

const ResumeStatus = styled.span`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: ${props => {
    switch (props.status) {
      case 'new': return '#dbeafe';
      case 'reviewed': return '#fef3c7';
      case 'shortlisted': return '#d1fae5';
      case 'rejected': return '#fee2e2';
      case 'hired': return '#e0e7ff';
      default: return '#f1f5f9';
    }
  }};
  color: ${props => {
    switch (props.status) {
      case 'new': return '#1e40af';
      case 'reviewed': return '#d97706';
      case 'shortlisted': return '#059669';
      case 'rejected': return '#dc2626';
      case 'hired': return '#7c3aed';
      default: return '#64748b';
    }
  }};
`;

const ResumeActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button`
  padding: 0.5rem;
  border: none;
  border-radius: 0.5rem;
  background: #f1f5f9;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: #e2e8f0;
    color: #334155;
  }

  &.danger:hover {
    background: #fee2e2;
    color: #dc2626;
  }
`;

const ResumeSkills = styled.div`
  margin-bottom: 1rem;
`;

const SkillsTitle = styled.h4`
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  margin: 0 0 0.5rem 0;
`;

const SkillsList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const SkillTag = styled.span`
  padding: 0.25rem 0.5rem;
  background: #e0e7ff;
  color: #3730a3;
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 500;
`;

const ResumeMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
  color: #64748b;
`;

const Rating = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const Resumes = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadData, setUploadData] = useState({
    name: '',
    email: '',
    phone: '',
    jobPosition: ''
  });

  useEffect(() => {
    fetchResumes();
  }, [searchTerm, statusFilter]);

  const fetchResumes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      
      const response = await axios.get(`/api/resumes?${params}`);
      setResumes(response.data.candidates);
    } catch (error) {
      console.error('Error fetching resumes:', error);
      toast.error('Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      handleFileUpload(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1
  });

  const handleFileUpload = async (file) => {
    try {
      setUploadLoading(true);
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('name', uploadData.name);
      formData.append('email', uploadData.email);
      formData.append('phone', uploadData.phone);
      formData.append('jobPosition', uploadData.jobPosition);

      const response = await axios.post('/api/resumes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      toast.success('Resume uploaded successfully!');
      setShowUploadModal(false);
      setUploadData({ name: '', email: '', phone: '', jobPosition: '' });
      fetchResumes();
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleStatusUpdate = async (resumeId, newStatus) => {
    try {
      await axios.put(`/api/resumes/${resumeId}/status`, { status: newStatus });
      toast.success('Status updated successfully');
      fetchResumes();
    } catch (error) {
      console.error('Status update error:', error);
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (resumeId) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      try {
        await axios.delete(`/api/resumes/${resumeId}`);
        toast.success('Resume deleted successfully');
        fetchResumes();
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete resume');
      }
    }
  };

  const handleRatingUpdate = async (resumeId, rating) => {
    try {
      await axios.put(`/api/resumes/${resumeId}/rating`, { rating });
      toast.success('Rating updated successfully');
      fetchResumes();
    } catch (error) {
      console.error('Rating update error:', error);
      toast.error('Failed to update rating');
    }
  };

  return (
    <ResumesContainer>
      <Header>
        <Title>Resume Management</Title>
        <Controls>
          <SearchContainer>
            <FiSearch color="#94a3b8" />
            <SearchInput
              placeholder="Search resumes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
          <FilterSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="rejected">Rejected</option>
            <option value="hired">Hired</option>
          </FilterSelect>
          <Button
            variant="primary"
            onClick={() => setShowUploadModal(true)}
          >
            <FiPlus />
            Upload Resume
          </Button>
        </Controls>
      </Header>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div className="spinner" />
        </div>
      ) : (
        <ResumesGrid>
          {resumes.map((resume) => (
            <motion.div
              key={resume._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ResumeCard>
                <ResumeHeader>
                  <ResumeInfo>
                    <ResumeName>{resume.name}</ResumeName>
                    <ResumeEmail>{resume.email}</ResumeEmail>
                    <ResumeStatus status={resume.status}>
                      {resume.status}
                    </ResumeStatus>
                  </ResumeInfo>
                  <ResumeActions>
                    <ActionButton title="View Details">
                      <FiEye />
                    </ActionButton>
                    <ActionButton title="Edit">
                      <FiEdit />
                    </ActionButton>
                    <ActionButton 
                      title="Delete"
                      className="danger"
                      onClick={() => handleDelete(resume._id)}
                    >
                      <FiTrash2 />
                    </ActionButton>
                  </ResumeActions>
                </ResumeHeader>

                {resume.parsedData?.skills && resume.parsedData.skills.length > 0 && (
                  <ResumeSkills>
                    <SkillsTitle>Skills</SkillsTitle>
                    <SkillsList>
                      {resume.parsedData.skills.slice(0, 5).map((skill, index) => (
                        <SkillTag key={index}>{skill}</SkillTag>
                      ))}
                      {resume.parsedData.skills.length > 5 && (
                        <SkillTag>+{resume.parsedData.skills.length - 5} more</SkillTag>
                      )}
                    </SkillsList>
                  </ResumeSkills>
                )}

                <ResumeMeta>
                  <div>
                    {resume.resume?.fileSize && (
                      <span>{(resume.resume.fileSize / 1024 / 1024).toFixed(1)} MB</span>
                    )}
                  </div>
                  <Rating>
                    <FiStar color="#fbbf24" />
                    <span>{resume.rating || 0}/5</span>
                  </Rating>
                </ResumeMeta>
              </ResumeCard>
            </motion.div>
          ))}
        </ResumesGrid>
      )}

      {showUploadModal && (
        <UploadModal onClick={() => setShowUploadModal(false)}>
          <UploadCard onClick={(e) => e.stopPropagation()}>
            <UploadTitle>Upload New Resume</UploadTitle>
            
            <Dropzone {...getRootProps()} isDragActive={isDragActive}>
              <input {...getInputProps()} />
              <DropzoneIcon>
                <FiUpload />
              </DropzoneIcon>
              <DropzoneText>
                {isDragActive ? 'Drop the file here' : 'Drag & drop a resume file here'}
              </DropzoneText>
              <DropzoneSubtext>
                Supports PDF, DOC, and DOCX files up to 10MB
              </DropzoneSubtext>
            </Dropzone>

            <Form>
              <FormRow>
                <FormGroup>
                  <Label>Candidate Name *</Label>
                  <Input
                    type="text"
                    value={uploadData.name}
                    onChange={(e) => setUploadData({...uploadData, name: e.target.value})}
                    placeholder="Enter candidate name"
                    required
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    value={uploadData.email}
                    onChange={(e) => setUploadData({...uploadData, email: e.target.value})}
                    placeholder="Enter email address"
                    required
                  />
                </FormGroup>
              </FormRow>

              <FormRow>
                <FormGroup>
                  <Label>Phone</Label>
                  <Input
                    type="tel"
                    value={uploadData.phone}
                    onChange={(e) => setUploadData({...uploadData, phone: e.target.value})}
                    placeholder="Enter phone number"
                  />
                </FormGroup>
                <FormGroup>
                  <Label>Job Position</Label>
                  <Input
                    type="text"
                    value={uploadData.jobPosition}
                    onChange={(e) => setUploadData({...uploadData, jobPosition: e.target.value})}
                    placeholder="Enter job position"
                  />
                </FormGroup>
              </FormRow>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowUploadModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={uploadLoading || !uploadData.name || !uploadData.email}
                >
                  {uploadLoading ? 'Uploading...' : 'Upload Resume'}
                </Button>
              </div>
            </Form>
          </UploadCard>
        </UploadModal>
      )}
    </ResumesContainer>
  );
};

export default Resumes;