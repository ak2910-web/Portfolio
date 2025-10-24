import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import { useAuth } from '../contexts/AuthContext';
import { FiUser, FiMail, FiBuilding, FiSave, FiEdit3 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ProfileContainer = styled.div`
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
`;

const Header = styled.div`
  margin-bottom: 2rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
`;

const Subtitle = styled.p`
  color: #64748b;
  margin: 0;
  font-size: 1.125rem;
`;

const ProfileCard = styled(Card)`
  padding: 2rem;
`;

const AvatarSection = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid #e2e8f0;

  @media (max-width: 768px) {
    flex-direction: column;
    text-align: center;
  }
`;

const Avatar = styled.div`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 3rem;
  font-weight: 600;
  box-shadow: 0 10px 25px -3px rgba(102, 126, 234, 0.3);
`;

const AvatarInfo = styled.div`
  flex: 1;
`;

const UserName = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
`;

const UserRole = styled.p`
  color: #667eea;
  margin: 0 0 0.5rem 0;
  font-weight: 500;
  text-transform: capitalize;
`;

const UserCompany = styled.p`
  color: #64748b;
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

  @media (max-width: 768px) {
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
  background: #f8fafc;

  &:focus {
    outline: none;
    border-color: #667eea;
    background: white;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &:disabled {
    background: #f1f5f9;
    color: #64748b;
    cursor: not-allowed;
  }

  &::placeholder {
    color: #94a3b8;
  }
`;

const Select = styled.select`
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.75rem;
  font-size: 1rem;
  transition: all 0.2s ease;
  background: #f8fafc;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #667eea;
    background: white;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &:disabled {
    background: #f1f5f9;
    color: #64748b;
    cursor: not-allowed;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const StatsSection = styled.div`
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e2e8f0;
`;

const StatsTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 1rem 0;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
`;

const StatItem = styled.div`
  padding: 1rem;
  background: #f8fafc;
  border-radius: 0.75rem;
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.25rem;
`;

const StatLabel = styled.div`
  color: #64748b;
  font-size: 0.875rem;
  font-weight: 500;
`;

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    company: ''
  });
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        company: user.company || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }

    setLoading(true);
    const result = await updateProfile(formData);
    setLoading(false);

    if (result.success) {
      setEditing(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || '',
      company: user.company || ''
    });
    setEditing(false);
  };

  if (!user) {
    return (
      <ProfileContainer>
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div className="spinner" />
        </div>
      </ProfileContainer>
    );
  }

  return (
    <ProfileContainer>
      <Header>
        <Title>Profile Settings</Title>
        <Subtitle>Manage your account information and preferences</Subtitle>
      </Header>

      <ProfileCard>
        <AvatarSection>
          <Avatar>
            <FiUser />
          </Avatar>
          <AvatarInfo>
            <UserName>{user.name}</UserName>
            <UserRole>{user.role}</UserRole>
            <UserCompany>{user.company || 'No company specified'}</UserCompany>
          </AvatarInfo>
        </AvatarSection>

        <Form onSubmit={handleSubmit}>
          <FormRow>
            <FormGroup>
              <Label>Full Name</Label>
              <Input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter your full name"
                required
              />
            </FormGroup>
            <FormGroup>
              <Label>Email Address</Label>
              <Input
                type="email"
                value={user.email}
                disabled
                placeholder="Email address"
              />
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup>
              <Label>Company</Label>
              <Input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                disabled={!editing}
                placeholder="Enter your company name"
              />
            </FormGroup>
            <FormGroup>
              <Label>Role</Label>
              <Select disabled>
                <option value={user.role}>{user.role}</option>
              </Select>
            </FormGroup>
          </FormRow>

          <ButtonGroup>
            {editing ? (
              <>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleCancel}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={loading}
                >
                  <FiSave />
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </>
            ) : (
              <Button
                type="button"
                variant="primary"
                onClick={() => setEditing(true)}
              >
                <FiEdit3 />
                Edit Profile
              </Button>
            )}
          </ButtonGroup>
        </Form>

        <StatsSection>
          <StatsTitle>Account Statistics</StatsTitle>
          <StatsGrid>
            <StatItem>
              <StatValue>0</StatValue>
              <StatLabel>Resumes Uploaded</StatLabel>
            </StatItem>
            <StatItem>
              <StatValue>0</StatValue>
              <StatLabel>Candidates Reviewed</StatLabel>
            </StatItem>
            <StatItem>
              <StatValue>0</StatValue>
              <StatLabel>Jobs Created</StatLabel>
            </StatItem>
            <StatItem>
              <StatValue>0</StatValue>
              <StatLabel>Successful Hires</StatLabel>
            </StatItem>
          </StatsGrid>
        </StatsSection>
      </ProfileCard>
    </ProfileContainer>
  );
};

export default Profile;