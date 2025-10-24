import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';

const CardContainer = styled(motion.div)`
  background: white;
  border-radius: 1rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: 1px solid #e2e8f0;
  overflow: hidden;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    transform: translateY(-2px);
  }

  ${props => props.clickable && `
    cursor: pointer;
    
    &:hover {
      border-color: #667eea;
    }
  `}
`;

const CardHeader = styled.div`
  padding: 1.5rem 1.5rem 0 1.5rem;
  border-bottom: ${props => props.border ? '1px solid #e2e8f0' : 'none'};
  margin-bottom: ${props => props.border ? '1rem' : '0'};
`;

const CardTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.5rem 0;
`;

const CardSubtitle = styled.p`
  color: #64748b;
  font-size: 0.875rem;
  margin: 0;
`;

const CardBody = styled.div`
  padding: ${props => props.noPadding ? '0' : '1.5rem'};
`;

const CardFooter = styled.div`
  padding: 0 1.5rem 1.5rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  margin-top: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Card = ({ 
  children, 
  title, 
  subtitle, 
  header, 
  footer, 
  clickable = false,
  onClick,
  noPadding = false,
  ...props 
}) => {
  return (
    <CardContainer
      clickable={clickable}
      onClick={onClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      {...props}
    >
      {(title || subtitle || header) && (
        <CardHeader border={title || subtitle}>
          {header || (
            <>
              {title && <CardTitle>{title}</CardTitle>}
              {subtitle && <CardSubtitle>{subtitle}</CardSubtitle>}
            </>
          )}
        </CardHeader>
      )}
      
      <CardBody noPadding={noPadding}>
        {children}
      </CardBody>
      
      {footer && <CardFooter>{footer}</CardFooter>}
    </CardContainer>
  );
};

export default Card;