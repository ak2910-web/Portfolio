import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { motion } from 'framer-motion';
import {
  Users,
  Search,
  Filter,
  MoreVertical,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  Star,
  TrendingUp,
  User,
  Briefcase,
  MapPin,
  Calendar
} from 'lucide-react';
import { toast } from 'react-toastify';
import axios from 'axios';

const Shortlist = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [showAutoShortlistModal, setShowAutoShortlistModal] = useState(false);
  const queryClient = useQueryClient();

  const { data: jobsData } = useQuery('jobs', async () => {
    const response = await axios.get('/api/jobs');
    return response.data;
  });

  const { data: shortlistData, isLoading } = useQuery(
    ['shortlist', selectedJob, searchTerm, statusFilter],
    async () => {
      const params = new URLSearchParams();
      if (selectedJob) params.append('job', selectedJob);
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter) params.append('status', statusFilter);
      
      const response = await axios.get(`/api/shortlist?${params.toString()}`);
      return response.data;
    }
  );

  const updateStatusMutation = useMutation(
    async ({ shortlistId, status, notes }) => {
      const response = await axios.patch(`/api/shortlist/${shortlistId}/status`, {
        status,
        notes
      });
      return response.data;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('shortlist');
        toast.success('Status updated successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update status');
      }
    }
  );

  const autoShortlistMutation = useMutation(
    async ({ jobId, minScore, maxResults }) => {
      const response = await axios.post(`/api/shortlist/job/${jobId}/auto`, {
        minScore,
        maxResults
      });
      return response.data;
    },
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries('shortlist');
        toast.success(`Auto-shortlisted ${data.shortlistedResumes} resumes!`);
        setShowAutoShortlistModal(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Auto-shortlisting failed');
      }
    }
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'shortlisted':
        return 'bg-green-100 text-green-800';
      case 'reviewed':
        return 'bg-blue-100 text-blue-800';
      case 'interviewed':
        return 'bg-purple-100 text-purple-800';
      case 'hired':
        return 'bg-emerald-100 text-emerald-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Shortlist</h1>
          <p className="mt-1 text-sm text-gray-500">
            Review and manage shortlisted candidates
          </p>
        </div>
        {selectedJob && (
          <button
            onClick={() => setShowAutoShortlistModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Auto-Shortlist
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search candidates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <select
              value={selectedJob}
              onChange={(e) => setSelectedJob(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Jobs</option>
              {jobsData?.jobs?.map((job) => (
                <option key={job._id} value={job._id}>
                  {job.title}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="interviewed">Interviewed</option>
              <option value="hired">Hired</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {/* Shortlist Cards */}
      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : shortlistData?.shortlists?.length === 0 ? (
        <div className="text-center py-12">
          <Users className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No shortlisted candidates</h3>
          <p className="mt-1 text-sm text-gray-500">
            {selectedJob ? 'Try adjusting your search criteria or auto-shortlist candidates.' : 'Select a job to view shortlisted candidates.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shortlistData?.shortlists?.map((shortlist, index) => (
            <motion.div
              key={shortlist._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-12 w-12 rounded-full bg-blue-500 flex items-center justify-center">
                        <span className="text-white font-medium text-lg">
                          {shortlist.resume?.parsedData?.personalInfo?.name?.charAt(0).toUpperCase() || 'U'}
                        </span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-medium text-gray-900 truncate">
                        {shortlist.resume?.parsedData?.personalInfo?.name || 'Unknown'}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">
                        {shortlist.resume?.parsedData?.personalInfo?.email || 'No email'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`text-2xl font-bold ${getScoreColor(shortlist.score)}`}>
                      {shortlist.score}%
                    </span>
                    <div className="relative">
                      <button className="p-1 text-gray-400 hover:text-gray-600">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span className="flex items-center">
                      <Briefcase className="h-4 w-4 mr-1" />
                      {shortlist.job?.title || 'Unknown Job'}
                    </span>
                    <span className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {shortlist.resume?.parsedData?.personalInfo?.location || 'Unknown'}
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(shortlist.status)}`}>
                      {shortlist.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(shortlist.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {shortlist.resume?.skills && shortlist.resume.skills.length > 0 && (
                  <div className="mt-4">
                    <div className="flex flex-wrap gap-1">
                      {shortlist.resume.skills.slice(0, 3).map((skill, skillIndex) => (
                        <span
                          key={skillIndex}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {skill}
                        </span>
                      ))}
                      {shortlist.resume.skills.length > 3 && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          +{shortlist.resume.skills.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        // View candidate details
                        console.log('View candidate:', shortlist._id);
                      }}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => {
                        // View match explanation
                        console.log('View explanation:', shortlist._id);
                      }}
                      className="text-gray-600 hover:text-gray-800 text-sm font-medium"
                    >
                      Match Details
                    </button>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => updateStatusMutation.mutate({
                        shortlistId: shortlist._id,
                        status: 'shortlisted'
                      })}
                      className="p-1 text-green-600 hover:text-green-800"
                      title="Shortlist"
                    >
                      <CheckCircle className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => updateStatusMutation.mutate({
                        shortlistId: shortlist._id,
                        status: 'rejected'
                      })}
                      className="p-1 text-red-600 hover:text-red-800"
                      title="Reject"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Auto-Shortlist Modal */}
      {showAutoShortlistModal && (
        <AutoShortlistModal
          jobId={selectedJob}
          onClose={() => setShowAutoShortlistModal(false)}
          onSubmit={(data) => autoShortlistMutation.mutate(data)}
          isLoading={autoShortlistMutation.isLoading}
        />
      )}
    </div>
  );
};

// Auto-Shortlist Modal Component
const AutoShortlistModal = ({ jobId, onClose, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    minScore: 60,
    maxResults: 20
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: parseInt(e.target.value)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      jobId,
      ...formData
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} />
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="sm:flex sm:items-start">
                <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    Auto-Shortlist Candidates
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Minimum Match Score (%)
                      </label>
                      <input
                        type="number"
                        name="minScore"
                        value={formData.minScore}
                        onChange={handleChange}
                        min="0"
                        max="100"
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Only candidates with this score or higher will be shortlisted
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Maximum Results
                      </label>
                      <input
                        type="number"
                        name="maxResults"
                        value={formData.maxResults}
                        onChange={handleChange}
                        min="1"
                        max="100"
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Maximum number of candidates to shortlist
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
              >
                {isLoading ? 'Processing...' : 'Auto-Shortlist'}
              </button>
              <button
                type="button"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={onClose}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Shortlist;