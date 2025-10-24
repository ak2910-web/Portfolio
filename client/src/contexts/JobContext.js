import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';

const JobContext = createContext();

export const useJobs = () => {
  const context = useContext(JobContext);
  if (!context) {
    throw new Error('useJobs must be used within a JobProvider');
  }
  return context;
};

export const JobProvider = ({ children }) => {
  const [jobs, setJobs] = useState([]);
  const [currentJob, setCurrentJob] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchJobs = async (status = 'active', page = 1, limit = 10) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/jobs?status=${status}&page=${page}&limit=${limit}`);
      setJobs(response.data.jobs);
      return response.data;
    } catch (error) {
      console.error('Error fetching jobs:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const fetchJob = async (id) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/jobs/${id}`);
      setCurrentJob(response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching job:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const createJob = async (jobData) => {
    try {
      const response = await axios.post('/api/jobs', jobData);
      return response.data;
    } catch (error) {
      console.error('Error creating job:', error);
      throw error;
    }
  };

  const updateJob = async (id, jobData) => {
    try {
      const response = await axios.put(`/api/jobs/${id}`, jobData);
      return response.data;
    } catch (error) {
      console.error('Error updating job:', error);
      throw error;
    }
  };

  const deleteJob = async (id) => {
    try {
      const response = await axios.delete(`/api/jobs/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error deleting job:', error);
      throw error;
    }
  };

  const getJobStats = async (id) => {
    try {
      const response = await axios.get(`/api/jobs/${id}/stats`);
      return response.data;
    } catch (error) {
      console.error('Error fetching job stats:', error);
      throw error;
    }
  };

  const value = {
    jobs,
    currentJob,
    loading,
    fetchJobs,
    fetchJob,
    createJob,
    updateJob,
    deleteJob,
    getJobStats,
    setCurrentJob
  };

  return (
    <JobContext.Provider value={value}>
      {children}
    </JobContext.Provider>
  );
};