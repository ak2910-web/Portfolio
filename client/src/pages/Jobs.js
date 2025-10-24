import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import { 
  FiBriefcase, 
  FiPlus,
  FiSearch,
  FiFilter,
  FiEdit,
  FiTrash2,
  FiUsers,
  FiMapPin,
  FiDollarSign,
  FiCalendar,
  FiClock
} from 'react-icons/fi';
import axios from 'axios';
import toast from 'react-hot-toast';

const JobsContainer = styled.div`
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

const JobsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
`;

const JobCard = styled(Card)`
  padding: 1.5rem;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1);
  }
`;

const JobHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const JobInfo = styled.div`
  flex: 1;
`;

const JobTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
`;

const JobDepartment = styled.p`
  color: #64748b;
  margin: 0 0 1rem 0;
  font-size: 0.875rem;
`;

const JobStatus = styled.span`
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: ${props => {
    switch (props.status) {
      case 'draft': return '#f1f5f9';
      case 'active': return '#d1fae5';
      case 'paused': return '#fef3c7';
      case 'closed': return '#fee2e2';
      default: return '#f1f5f9';
    }
  }};
  color: ${props => {
    switch (props.status) {
      case 'draft': return '#64748b';
      case 'active': return '#059669';
      case 'paused': return '#d97706';
      case 'closed': return '#dc2626';
      default: return '#64748b';
    }
  }};
`;

const JobActions = styled.div`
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

const JobDescription = styled.p`
  color: #64748b;
  margin: 0 0 1rem 0;
  font-size: 0.875rem;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const JobDetails = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const JobDetail = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #64748b;
  font-size: 0.875rem;
`;

const JobMeta = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.875rem;
  color: #64748b;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
`;

const CandidateCount = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #667eea;
  font-weight: 500;
`;

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchJobs();
  }, [searchTerm, statusFilter]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/jobs');
      let filteredJobs = response.data.jobs;

      if (searchTerm) {
        filteredJobs = filteredJobs.filter(job =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      if (statusFilter !== 'all') {
        filteredJobs = filteredJobs.filter(job => job.status === statusFilter);
      }

      setJobs(filteredJobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId) => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      try {
        await axios.delete(`/api/jobs/${jobId}`);
        toast.success('Job deleted successfully');
        fetchJobs();
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete job');
      }
    }
  };

  const formatSalary = (min, max, currency = 'USD') => {
    if (!min && !max) return 'Not specified';
    if (!min) return `Up to ${currency} ${max?.toLocaleString()}`;
    if (!max) return `${currency} ${min?.toLocaleString()}+`;
    return `${currency} ${min?.toLocaleString()} - ${max?.toLocaleString()}`;
  };

  return (
    <JobsContainer>
      <Header>
        <Title>Job Management</Title>
        <Controls>
          <SearchContainer>
            <FiSearch color="#94a3b8" />
            <SearchInput
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchContainer>
          <FilterSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="closed">Closed</option>
          </FilterSelect>
          <Button
            variant="primary"
            onClick={() => {/* TODO: Add create job modal */}}
          >
            <FiPlus />
            Create Job
          </Button>
        </Controls>
      </Header>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div className="spinner" />
        </div>
      ) : (
        <JobsGrid>
          {jobs.map((job) => (
            <motion.div
              key={job._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <JobCard>
                <JobHeader>
                  <JobInfo>
                    <JobTitle>{job.title}</JobTitle>
                    <JobDepartment>{job.department || 'General'}</JobDepartment>
                    <JobStatus status={job.status}>
                      {job.status}
                    </JobStatus>
                  </JobInfo>
                  <JobActions>
                    <ActionButton title="Edit Job">
                      <FiEdit />
                    </ActionButton>
                    <ActionButton 
                      title="Delete Job"
                      className="danger"
                      onClick={() => handleDelete(job._id)}
                    >
                      <FiTrash2 />
                    </ActionButton>
                  </JobActions>
                </JobHeader>

                <JobDescription>
                  {job.description}
                </JobDescription>

                <JobDetails>
                  <JobDetail>
                    <FiMapPin size={14} />
                    {job.location?.city && job.location?.state 
                      ? `${job.location.city}, ${job.location.state}`
                      : 'Location not specified'
                    }
                  </JobDetail>
                  <JobDetail>
                    <FiDollarSign size={14} />
                    {formatSalary(job.salary?.min, job.salary?.max, job.salary?.currency)}
                  </JobDetail>
                  <JobDetail>
                    <FiClock size={14} />
                    {job.employmentType || 'Full-time'}
                  </JobDetail>
                  <JobDetail>
                    <FiCalendar size={14} />
                    {job.deadline 
                      ? new Date(job.deadline).toLocaleDateString()
                      : 'No deadline'
                    }
                  </JobDetail>
                </JobDetails>

                <JobMeta>
                  <div>
                    <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                  </div>
                  <CandidateCount>
                    <FiUsers size={14} />
                    {job.candidates?.length || 0} candidates
                  </CandidateCount>
                </JobMeta>
              </JobCard>
            </motion.div>
          ))}
        </JobsGrid>
      )}

      {jobs.length === 0 && !loading && (
        <Card style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <FiBriefcase size={64} color="#cbd5e1" style={{ margin: '0 auto 1rem auto' }} />
          <h3 style={{ color: '#64748b', margin: '0 0 0.5rem 0' }}>No jobs found</h3>
          <p style={{ color: '#94a3b8', margin: '0 0 2rem 0' }}>
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your search or filter criteria'
              : 'Create your first job posting to get started'
            }
          </p>
          <Button variant="primary">
            <FiPlus />
            Create Job
          </Button>
        </Card>
      )}
    </JobsContainer>
  );
};

export default Jobs;