import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Users,
  Briefcase,
  Star,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  LogIn,
  UserPlus
} from 'lucide-react';

const DashboardContainer = styled.div`
  max-width: 1200px;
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

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled(motion.div)`
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
`;

const StatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
`;

const StatIcon = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  background: ${props => props.color || '#667eea'};
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 0.25rem;
`;

const StatLabel = styled.div`
  color: #64748b;
  font-size: 0.875rem;
  font-weight: 500;
`;

const StatChange = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: ${props => props.positive ? '#059669' : '#dc2626'};
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: ${props => props.public ? '1fr' : '2fr 1fr'};
  gap: 1.5rem;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const RecentActivity = styled.div`
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
`;

const SectionTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 1rem;
`;

const ActivityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ActivityItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 0.5rem;
  background: #f8fafc;
`;

const ActivityIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.color || '#667eea'};
  color: white;
`;

const ActivityContent = styled.div`
  flex: 1;
`;

const ActivityText = styled.div`
  font-size: 0.875rem;
  color: #1e293b;
  font-weight: 500;
`;

const ActivityTime = styled.div`
  font-size: 0.75rem;
  color: #64748b;
`;

const QuickActions = styled.div`
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
`;

const ActionButton = styled.button`
  width: 100%;
  padding: 0.875rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.75rem;
  background: white;
  color: #64748b;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
  
  &:hover {
    border-color: #667eea;
    color: #667eea;
    background: #f8fafc;
  }
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const WelcomeSection = styled.div`
  text-align: center;
  padding: 4rem 1rem;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #e2e8f0;
  margin-bottom: 2rem;
`;

const WelcomeTitle = styled.h1`
  font-size: 2.5rem;
  color: #1e293b;
  margin-bottom: 1rem;
`;

const WelcomeText = styled.p`
  color: #64748b;
  font-size: 1.125rem;
  margin-bottom: 2rem;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: center;
`;

const Button = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 500;
  transition: all 0.2s;
  
  ${props => props.primary ? `
    background: #667eea;
    color: white;
    &:hover {
      background: #5a67d8;
    }
  ` : `
    background: white;
    color: #667eea;
    border: 2px solid #667eea;
    &:hover {
      background: #f8fafc;
    }
  `}
`;

const Dashboard = () => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return (
      <DashboardContainer>
        <WelcomeSection>
          <WelcomeTitle>Welcome to Resume Shortlisting System</WelcomeTitle>
          <WelcomeText>
            Streamline your hiring process with AI-powered resume analysis and candidate shortlisting.
            Join us to get started!
          </WelcomeText>
          <ButtonGroup>
            <Button to="/register" primary>
              <UserPlus size={20} />
              Sign Up Now
            </Button>
            <Button to="/login">
              <LogIn size={20} />
              Sign In
            </Button>
          </ButtonGroup>
        </WelcomeSection>
        
        <StatsGrid>
          <StatCard
            whileHover={{ y: -5 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <StatHeader>
              <StatIcon color="#667eea">
                <Users size={24} />
              </StatIcon>
            </StatHeader>
            <StatValue>1,000+</StatValue>
            <StatLabel>Active Users</StatLabel>
          </StatCard>
          
          <StatCard
            whileHover={{ y: -5 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <StatHeader>
              <StatIcon color="#059669">
                <Briefcase size={24} />
              </StatIcon>
            </StatHeader>
            <StatValue>500+</StatValue>
            <StatLabel>Jobs Posted</StatLabel>
          </StatCard>
          
          <StatCard
            whileHover={{ y: -5 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <StatHeader>
              <StatIcon color="#eab308">
                <Star size={24} />
              </StatIcon>
            </StatHeader>
            <StatValue>98%</StatValue>
            <StatLabel>Satisfaction Rate</StatLabel>
          </StatCard>
        </StatsGrid>
      </DashboardContainer>
    );
  }
  
  const stats = [
    {
      label: 'Total Candidates',
      value: '1,234',
      change: '+12%',
      positive: true,
      icon: Users,
      color: '#667eea'
    },
    {
      label: 'Active Jobs',
      value: '24',
      change: '+3',
      positive: true,
      icon: Briefcase,
      color: '#10b981'
    },
    {
      label: 'Shortlisted',
      value: '156',
      change: '+8%',
      positive: true,
      icon: Star,
      color: '#f59e0b'
    },
    {
      label: 'Hired This Month',
      value: '12',
      change: '+2',
      positive: true,
      icon: CheckCircle,
      color: '#059669'
    }
  ];

  const activities = [
    {
      text: 'New candidate John Doe applied for Senior Developer position',
      time: '2 minutes ago',
      icon: Users,
      color: '#667eea'
    },
    {
      text: 'Sarah Wilson was shortlisted for Product Manager role',
      time: '15 minutes ago',
      icon: Star,
      color: '#f59e0b'
    },
    {
      text: 'Job posting "Frontend Developer" received 5 new applications',
      time: '1 hour ago',
      icon: Briefcase,
      color: '#10b981'
    },
    {
      text: 'Michael Chen completed the interview process',
      time: '2 hours ago',
      icon: CheckCircle,
      color: '#059669'
    }
  ];

  return (
    <DashboardContainer>
      <Header>
        <Title>Dashboard</Title>
        <Subtitle>Welcome back! Here's what's happening with your recruitment.</Subtitle>
      </Header>

      <StatsGrid>
        {stats.map((stat, index) => (
          <StatCard
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <StatHeader>
              <StatIcon color={stat.color}>
                <stat.icon size={24} />
              </StatIcon>
              <StatChange positive={stat.positive}>
                <TrendingUp size={16} />
                {stat.change}
              </StatChange>
            </StatHeader>
            <StatValue>{stat.value}</StatValue>
            <StatLabel>{stat.label}</StatLabel>
          </StatCard>
        ))}
      </StatsGrid>

      <ContentGrid>
        <RecentActivity>
          <SectionTitle>Recent Activity</SectionTitle>
          <ActivityList>
            {activities.map((activity, index) => (
              <ActivityItem key={index}>
                <ActivityIcon color={activity.color}>
                  <activity.icon size={16} />
                </ActivityIcon>
                <ActivityContent>
                  <ActivityText>{activity.text}</ActivityText>
                  <ActivityTime>{activity.time}</ActivityTime>
                </ActivityContent>
              </ActivityItem>
            ))}
          </ActivityList>
        </RecentActivity>

        <QuickActions>
          <SectionTitle>Quick Actions</SectionTitle>
          <ActionButton>
            <Users size={20} />
            Upload Resumes
          </ActionButton>
          <ActionButton>
            <Briefcase size={20} />
            Create New Job
          </ActionButton>
          <ActionButton>
            <Star size={20} />
            Review Shortlist
          </ActionButton>
          <ActionButton>
            <TrendingUp size={20} />
            View Analytics
          </ActionButton>
        </QuickActions>
      </ContentGrid>
    </DashboardContainer>
  );
};

export default Dashboard;