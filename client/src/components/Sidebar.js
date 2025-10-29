import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Star,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const SidebarContainer = styled(motion.aside)`
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: ${props => props.isOpen ? '280px' : '80px'};
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  transition: width 0.3s ease;
  z-index: 1000;
  overflow: hidden;
  
  @media (max-width: 768px) {
    transform: ${props => props.isOpen ? 'translateX(0)' : 'translateX(-100%)'};
    width: 280px;
  }
`;

const SidebarHeader = styled.div`
  padding: 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.25rem;
  font-weight: 700;
  opacity: ${props => props.isOpen ? 1 : 0};
  transition: opacity 0.3s ease;
`;

const ToggleButton = styled.button`
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: white;
  padding: 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`;

const Nav = styled.nav`
  padding: 1rem 0;
  flex: 1;
`;

const NavItem = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  transition: all 0.2s ease;
  position: relative;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: white;
  }
  
  &.active {
    background: rgba(255, 255, 255, 0.15);
    color: white;
    
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      background: white;
    }
  }
`;

const NavText = styled.span`
  opacity: ${props => props.isOpen ? 1 : 0};
  transition: opacity 0.3s ease;
  white-space: nowrap;
`;

const SidebarFooter = styled.div`
  padding: 1.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  opacity: ${props => props.isOpen ? 1 : 0};
  transition: opacity 0.3s ease;
`;

const UserAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
`;

const LogoutButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem;
  background: rgba(255, 255, 255, 0.1);
  border: none;
  color: white;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
`;

const Sidebar = ({ isOpen }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/candidates', icon: Users, label: 'Candidates' },
    { path: '/jobs', icon: Briefcase, label: 'Jobs' },
    { path: '/shortlist', icon: Star, label: 'Shortlist' },
    { path: '/profile', icon: User, label: 'Profile' }
  ];

  const handleLogout = () => {
    logout();
  };

  return (
    <SidebarContainer
      isOpen={isOpen}
      initial={false}
      animate={{ width: isOpen ? 280 : 80 }}
    >
      <SidebarHeader>
        <Logo isOpen={isOpen}>
          <LayoutDashboard size={24} />
          <span>ResumeAI</span>
        </Logo>
      </SidebarHeader>

      <Nav>
        {navItems.map((item) => {
          if (isAuthenticated) {
            return (
              <NavItem
                key={item.path}
                to={item.path}
                isActive={location.pathname === item.path}
              >
                <item.icon size={20} />
                <NavText isOpen={isOpen}>{item.label}</NavText>
              </NavItem>
            );
          }

          // If user is not authenticated, prevent navigation and prompt to login later
          return (
            <NavItem
              as="button"
              key={item.path}
              onClick={(e) => {
                e.preventDefault();
                toast('Please sign in to access this section');
              }}
              style={{ textAlign: 'left', width: '100%', background: 'transparent', border: 'none' }}
            >
              <item.icon size={20} />
              <NavText isOpen={isOpen}>{item.label}</NavText>
            </NavItem>
          );
        })}
      </Nav>

      <SidebarFooter>
        {isAuthenticated ? (
          <>
            <UserInfo isOpen={isOpen}>
              <UserAvatar>
                {user?.name?.charAt(0)?.toUpperCase()}
              </UserAvatar>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                  {user?.name}
                </div>
                <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>
                  {user?.role}
                </div>
              </div>
            </UserInfo>

            <LogoutButton onClick={handleLogout}>
              <LogOut size={20} />
              <NavText isOpen={isOpen}>Logout</NavText>
            </LogoutButton>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <LogoutButton onClick={() => navigate('/login')}>
                <LogOut size={18} />
                <NavText isOpen={isOpen}>Sign In</NavText>
              </LogoutButton>
              <LogoutButton onClick={() => navigate('/register')}>
                <LogOut size={18} />
                <NavText isOpen={isOpen}>Sign Up</NavText>
              </LogoutButton>
            </div>
          </>
        )}
      </SidebarFooter>
    </SidebarContainer>
  );
};

export default Sidebar;