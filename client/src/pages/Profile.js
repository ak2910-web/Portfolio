import React from 'react';
import styled from 'styled-components';
import { User, Mail, Building, Shield, Edit, Save } from 'lucide-react';

const ProfileContainer = styled.div`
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
  margin-bottom: 0.5rem;
`;

const Subtitle = styled.p`
  color: #64748b;
  font-size: 1rem;
`;

const ProfileCard = styled.div`
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
`;

const AvatarSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid #e2e8f0;
`;

const Avatar = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 2rem;
  font-weight: 700;
`;

const UserInfo = styled.div`
  flex: 1;
`;

const UserName = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 0.25rem;
`;

const UserRole = styled.div`
  color: #64748b;
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
`;

const UserEmail = styled.div`
  color: #64748b;
  font-size: 0.875rem;
`;

const EditButton = styled.button`
  padding: 0.5rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.5rem;
  background: white;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #667eea;
    color: #667eea;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
`;

const Input = styled.input`
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  transition: all 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const Select = styled.select`
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const SaveButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  transition: all 0.2s ease;
  align-self: flex-start;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
  }
`;

const Profile = () => {
  return (
    <ProfileContainer>
      <Header>
        <Title>Profile Settings</Title>
        <Subtitle>Manage your account information and preferences</Subtitle>
      </Header>

      <ProfileCard>
        <AvatarSection>
          <Avatar>JD</Avatar>
          <UserInfo>
            <UserName>John Doe</UserName>
            <UserRole>Recruiter</UserRole>
            <UserEmail>john.doe@company.com</UserEmail>
          </UserInfo>
          <EditButton>
            <Edit size={16} />
            Edit
          </EditButton>
        </AvatarSection>

        <Form>
          <FormGroup>
            <Label>Full Name</Label>
            <Input type="text" defaultValue="John Doe" />
          </FormGroup>

          <FormGroup>
            <Label>Email Address</Label>
            <Input type="email" defaultValue="john.doe@company.com" />
          </FormGroup>

          <FormGroup>
            <Label>Company</Label>
            <Input type="text" defaultValue="Tech Corp" />
          </FormGroup>

          <FormGroup>
            <Label>Role</Label>
            <Select defaultValue="recruiter">
              <option value="recruiter">Recruiter</option>
              <option value="hr">HR Manager</option>
              <option value="admin">Admin</option>
            </Select>
          </FormGroup>

          <SaveButton>
            <Save size={16} />
            Save Changes
          </SaveButton>
        </Form>
      </ProfileCard>
    </ProfileContainer>
  );
};

export default Profile;