import React from 'react';
import styled from 'styled-components';
import { Star, Search, Filter, Download, Eye, CheckCircle, XCircle } from 'lucide-react';

const ShortlistContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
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
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  transition: all 0.2s ease;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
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

const Shortlist = () => {
  return (
    <ShortlistContainer>
      <Header>
        <Title>Shortlist</Title>
        <SearchBar>
          <SearchContainer>
            <SearchIcon size={20} />
            <SearchInput placeholder="Search shortlisted candidates..." />
          </SearchContainer>
          <FilterButton>
            <Filter size={20} />
            Filter
          </FilterButton>
        </SearchBar>
        <ActionButton>
          <Download size={20} />
          Export List
        </ActionButton>
      </Header>

      <PlaceholderCard>
        <PlaceholderIcon>
          <Star size={40} />
        </PlaceholderIcon>
        <PlaceholderTitle>Shortlisted Candidates</PlaceholderTitle>
        <PlaceholderText>
          Review and manage your shortlisted candidates. Compare scores, add notes, and make hiring decisions.
        </PlaceholderText>
        <ActionButton>
          <Star size={20} />
          Start Shortlisting
        </ActionButton>
      </PlaceholderCard>
    </ShortlistContainer>
  );
};

export default Shortlist;