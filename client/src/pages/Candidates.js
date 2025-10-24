import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import { 
  FiUsers, 
  FiSearch, 
  FiFilter,
  FiEye,
  FiEdit,
  FiTrash2,
  FiStar,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCalendar
} from 'react-icons/fi';
import axios from 'axios';
import toast from 'react-hot-toast';

const CandidatesContainer = styled.div`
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

const CandidatesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
`;

const CandidateCard = styled(Card)`
  padding: 1.5rem;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1);
  }
`;

const CandidateHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const CandidateInfo = styled.div`
  flex: 1;
`;

const CandidateName = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
`;

const CandidateContact = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 1rem;
`;

const ContactItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #64748b;
  font-size: 0.875rem;
`;

const CandidateStatus = styled.span`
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

const CandidateActions = styled.div`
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

const CandidateSkills = styled.div`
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

const CandidateMeta = styled.div`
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

const StarRating = styled.div`
  display: flex;
  gap: 0.125rem;
`;

const Star = styled.span`
  color: ${props => props.filled ? '#fbbf24' : '#e5e7eb'};
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: #fbbf24;
  }
`;

const Candidates = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchCandidates();
  }, [searchTerm, statusFilter]);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('q', searchTerm);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      
      const response = await axios.get(`/api/candidates/search?${params}`);
      setCandidates(response.data.candidates);
    } catch (error) {
      console.error('Error fetching candidates:', error);
      toast.error('Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (candidateId, newStatus) => {
    try {
      await axios.put(`/api/resumes/${candidateId}/status`, { status: newStatus });
      toast.success('Status updated successfully');
      fetchCandidates();
    } catch (error) {
      console.error('Status update error:', error);
      toast.error('Failed to update status');
    }
  };

  const handleRatingUpdate = async (candidateId, rating) => {
    try {
      await axios.put(`/api/resumes/${candidateId}/rating`, { rating });
      toast.success('Rating updated successfully');
      fetchCandidates();
    } catch (error) {
      console.error('Rating update error:', error);
      toast.error('Failed to update rating');
    }
  };

  const handleDelete = async (candidateId) => {
    if (window.confirm('Are you sure you want to delete this candidate?')) {
      try {
        await axios.delete(`/api/resumes/${candidateId}`);
        toast.success('Candidate deleted successfully');
        fetchCandidates();
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete candidate');
      }
    }
  };

  const renderStars = (candidateId, currentRating) => {
    return (
      <StarRating>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            filled={star <= currentRating}
            onClick={() => handleRatingUpdate(candidateId, star)}
          >
            ★
          </Star>
        ))}
      </StarRating>
    );
  };

  return (
    <CandidatesContainer>
      <Header>
        <Title>Candidate Management</Title>
        <Controls>
          <SearchContainer>
            <FiSearch color="#94a3b8" />
            <SearchInput
              placeholder="Search candidates..."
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
        </Controls>
      </Header>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div className="spinner" />
        </div>
      ) : (
        <CandidatesGrid>
          {candidates.map((candidate) => (
            <motion.div
              key={candidate._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CandidateCard>
                <CandidateHeader>
                  <CandidateInfo>
                    <CandidateName>{candidate.name}</CandidateName>
                    <CandidateContact>
                      <ContactItem>
                        <FiMail size={14} />
                        {candidate.email}
                      </ContactItem>
                      {candidate.phone && (
                        <ContactItem>
                          <FiPhone size={14} />
                          {candidate.phone}
                        </ContactItem>
                      )}
                    </CandidateContact>
                    <CandidateStatus status={candidate.status}>
                      {candidate.status}
                    </CandidateStatus>
                  </CandidateInfo>
                  <CandidateActions>
                    <ActionButton title="View Details">
                      <FiEye />
                    </ActionButton>
                    <ActionButton title="Edit">
                      <FiEdit />
                    </ActionButton>
                    <ActionButton 
                      title="Delete"
                      className="danger"
                      onClick={() => handleDelete(candidate._id)}
                    >
                      <FiTrash2 />
                    </ActionButton>
                  </CandidateActions>
                </CandidateHeader>

                {candidate.parsedData?.skills && candidate.parsedData.skills.length > 0 && (
                  <CandidateSkills>
                    <SkillsTitle>Skills</SkillsTitle>
                    <SkillsList>
                      {candidate.parsedData.skills.slice(0, 6).map((skill, index) => (
                        <SkillTag key={index}>{skill}</SkillTag>
                      ))}
                      {candidate.parsedData.skills.length > 6 && (
                        <SkillTag>+{candidate.parsedData.skills.length - 6} more</SkillTag>
                      )}
                    </SkillsList>
                  </CandidateSkills>
                )}

                <CandidateMeta>
                  <div>
                    <ContactItem>
                      <FiCalendar size={14} />
                      {new Date(candidate.createdAt).toLocaleDateString()}
                    </ContactItem>
                  </div>
                  <Rating>
                    <span>Rating: </span>
                    {renderStars(candidate._id, candidate.rating || 0)}
                  </Rating>
                </CandidateMeta>
              </CandidateCard>
            </motion.div>
          ))}
        </CandidatesGrid>
      )}
    </CandidatesContainer>
  );
};

export default Candidates;