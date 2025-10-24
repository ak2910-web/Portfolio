import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import { 
  FiUsers, 
  FiFileText, 
  FiBriefcase, 
  FiTrendingUp,
  FiUpload,
  FiEye,
  FiCheckCircle,
  FiXCircle,
  FiClock
} from 'react-icons/fi';
import axios from 'axios';
import toast from 'react-hot-toast';

const DashboardContainer = styled.div`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const WelcomeSection = styled.div`
  margin-bottom: 2rem;
`;

const WelcomeTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const WelcomeSubtitle = styled.p`
  color: #64748b;
  font-size: 1.125rem;
  margin: 0;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled(Card)`
  padding: 1.5rem;
  text-align: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${props => props.color || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
  }
`;

const StatIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: ${props => props.bgColor || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem auto;
  color: white;
  font-size: 1.5rem;
`;

const StatValue = styled.h3`
  font-size: 2rem;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
`;

const StatLabel = styled.p`
  color: #64748b;
  margin: 0;
  font-weight: 500;
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const ActionCard = styled(Card)`
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  }
`;

const ActionIcon = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem auto;
  color: white;
  font-size: 2rem;
`;

const ActionTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
`;

const ActionDescription = styled.p`
  color: #64748b;
  margin: 0 0 1.5rem 0;
`;

const RecentActivity = styled(Card)`
  padding: 2rem;
`;

const ActivityTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 1.5rem 0;
`;

const ActivityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ActivityItem = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  background: #f8fafc;
  border-radius: 0.75rem;
  border-left: 4px solid #667eea;
`;

const ActivityIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #667eea;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1rem;
`;

const ActivityContent = styled.div`
  flex: 1;
`;

const ActivityText = styled.p`
  color: #1e293b;
  margin: 0 0 0.25rem 0;
  font-weight: 500;
`;

const ActivityTime = styled.p`
  color: #64748b;
  margin: 0;
  font-size: 0.875rem;
`;

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCandidates: 0,
    newResumes: 0,
    shortlisted: 0,
    hired: 0,
    avgRating: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/candidates/stats');
      const data = response.data.overview;
      setStats({
        totalCandidates: data.total || 0,
        newResumes: data.new || 0,
        shortlisted: data.shortlisted || 0,
        hired: data.hired || 0,
        avgRating: data.avgRating || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      icon: FiUpload,
      title: 'Upload Resume',
      description: 'Upload and parse new candidate resumes',
      action: () => window.location.href = '/resumes'
    },
    {
      icon: FiUsers,
      title: 'View Candidates',
      description: 'Browse and manage candidate profiles',
      action: () => window.location.href = '/candidates'
    },
    {
      icon: FiBriefcase,
      title: 'Manage Jobs',
      description: 'Create and manage job postings',
      action: () => window.location.href = '/jobs'
    }
  ];

  const recentActivities = [
    {
      icon: FiFileText,
      text: 'New resume uploaded: John Doe',
      time: '2 hours ago'
    },
    {
      icon: FiCheckCircle,
      text: 'Candidate shortlisted: Jane Smith',
      time: '4 hours ago'
    },
    {
      icon: FiEye,
      text: 'Resume reviewed: Mike Johnson',
      time: '6 hours ago'
    },
    {
      icon: FiBriefcase,
      text: 'New job posting created: Software Engineer',
      time: '1 day ago'
    }
  ];

  if (loading) {
    return (
      <DashboardContainer>
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div className="spinner" />
        </div>
      </DashboardContainer>
    );
  }

  return (
    <DashboardContainer>
      <WelcomeSection>
        <WelcomeTitle>Welcome to ResumeAI</WelcomeTitle>
        <WelcomeSubtitle>
          Streamline your recruitment process with AI-powered resume analysis
        </WelcomeSubtitle>
      </WelcomeSection>

      <StatsGrid>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <StatCard>
            <StatIcon>
              <FiUsers />
            </StatIcon>
            <StatValue>{stats.totalCandidates}</StatValue>
            <StatLabel>Total Candidates</StatLabel>
          </StatCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <StatCard>
            <StatIcon bgColor="linear-gradient(135deg, #10b981 0%, #059669 100%)">
              <FiClock />
            </StatIcon>
            <StatValue>{stats.newResumes}</StatValue>
            <StatLabel>New Resumes</StatLabel>
          </StatCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <StatCard>
            <StatIcon bgColor="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)">
              <FiCheckCircle />
            </StatIcon>
            <StatValue>{stats.shortlisted}</StatValue>
            <StatLabel>Shortlisted</StatLabel>
          </StatCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <StatCard>
            <StatIcon bgColor="linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)">
              <FiTrendingUp />
            </StatIcon>
            <StatValue>{stats.hired}</StatValue>
            <StatLabel>Hired</StatLabel>
          </StatCard>
        </motion.div>
      </StatsGrid>

      <QuickActions>
        {quickActions.map((action, index) => (
          <motion.div
            key={action.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + index * 0.1 }}
          >
            <ActionCard onClick={action.action}>
              <ActionIcon>
                <action.icon />
              </ActionIcon>
              <ActionTitle>{action.title}</ActionTitle>
              <ActionDescription>{action.description}</ActionDescription>
              <Button variant="primary" size="small">
                Get Started
              </Button>
            </ActionCard>
          </motion.div>
        ))}
      </QuickActions>

      <RecentActivity>
        <ActivityTitle>Recent Activity</ActivityTitle>
        <ActivityList>
          {recentActivities.map((activity, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
            >
              <ActivityItem>
                <ActivityIcon>
                  <activity.icon />
                </ActivityIcon>
                <ActivityContent>
                  <ActivityText>{activity.text}</ActivityText>
                  <ActivityTime>{activity.time}</ActivityTime>
                </ActivityContent>
              </ActivityItem>
            </motion.div>
          ))}
        </ActivityList>
      </RecentActivity>
    </DashboardContainer>
  );
};

export default Dashboard;