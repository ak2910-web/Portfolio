import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Users, 
  Star, 
  CheckCircle, 
  XCircle, 
  Clock,
  BarChart3,
  Download,
  Eye,
  Filter,
  Search
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Shortlist = () => {
  const { jobId } = useParams();
  const [shortlisted, setShortlisted] = useState([]);
  const [job, setJob] = useState(null);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    loadShortlistData();
  }, [jobId, statusFilter, currentPage]);

  const loadShortlistData = async () => {
    setLoading(true);
    try {
      const [jobRes, shortlistRes, statsRes] = await Promise.all([
        axios.get(`/api/jobs/${jobId}`),
        axios.get(`/api/shortlist/job/${jobId}?status=${statusFilter}&page=${currentPage}&limit=10`),
        axios.get(`/api/shortlist/stats/${jobId}`)
      ]);

      setJob(jobRes.data);
      setShortlisted(shortlistRes.data.shortlisted);
      setPagination(shortlistRes.data.pagination);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Error loading shortlist data:', error);
      toast.error('Failed to load shortlist data');
    } finally {
      setLoading(false);
    }
  };

  const handleAutoShortlist = async () => {
    try {
      await axios.post(`/api/shortlist/auto-shortlist/${jobId}`, { threshold: 70 });
      toast.success('Auto-shortlisting completed');
      loadShortlistData();
    } catch (error) {
      console.error('Auto-shortlist error:', error);
      toast.error('Failed to run auto-shortlisting');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`/api/shortlist/${id}/status`, { status });
      toast.success('Status updated successfully');
      loadShortlistData();
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'shortlisted':
        return 'text-green-600 bg-green-100';
      case 'hired':
        return 'text-blue-600 bg-blue-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-yellow-600 bg-yellow-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'shortlisted':
        return <CheckCircle className="h-4 w-4" />;
      case 'hired':
        return <Star className="h-4 w-4" />;
      case 'rejected':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const filteredShortlisted = shortlisted.filter(item =>
    item.original_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.skills?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const CandidateCard = ({ candidate }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{candidate.original_name}</h3>
          <div className="flex items-center text-gray-600 mb-2">
            <span className="text-sm">Resume Score: </span>
            <span className={`ml-1 font-medium ${getScoreColor(candidate.score)}`}>
              {candidate.score}%
            </span>
          </div>
          {candidate.experience_years > 0 && (
            <div className="text-sm text-gray-600 mb-2">
              {candidate.experience_years} years experience
            </div>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(candidate.status)}`}>
            {getStatusIcon(candidate.status)}
            <span className="ml-1 capitalize">{candidate.status}</span>
          </span>
        </div>
      </div>

      {candidate.skills && (
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-600 mb-2">Skills:</p>
          <div className="flex flex-wrap gap-2">
            {candidate.skills.split(',').slice(0, 6).map((skill, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
              >
                {skill.trim()}
              </span>
            ))}
            {candidate.skills.split(',').length > 6 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                +{candidate.skills.split(',').length - 6} more
              </span>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex space-x-2">
          <button className="inline-flex items-center px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
            <Eye className="h-4 w-4 mr-1" />
            View Resume
          </button>
          <button className="inline-flex items-center px-3 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
            <Download className="h-4 w-4 mr-1" />
            Download
          </button>
        </div>
        <div className="flex space-x-1">
          <select
            value={candidate.status}
            onChange={(e) => updateStatus(candidate.id, e.target.value)}
            className="text-xs border border-gray-300 rounded px-2 py-1"
          >
            <option value="pending">Pending</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="hired">Hired</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>
    </div>
  );

  const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex items-center space-x-4">
          <Link
            to="/jobs"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Shortlist - {job?.title}
            </h1>
            <p className="text-gray-600">{job?.company}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleAutoShortlist}
            className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
          >
            <BarChart3 className="h-5 w-5 mr-2" />
            Auto-Shortlist
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Candidates"
          value={stats.total_candidates || 0}
          icon={Users}
          color="bg-blue-100 text-blue-600"
          subtitle="All applicants"
        />
        <StatCard
          title="Shortlisted"
          value={stats.shortlisted_count || 0}
          icon={CheckCircle}
          color="bg-green-100 text-green-600"
          subtitle="Selected candidates"
        />
        <StatCard
          title="Hired"
          value={stats.hired_count || 0}
          icon={Star}
          color="bg-purple-100 text-purple-600"
          subtitle="Successfully hired"
        />
        <StatCard
          title="Average Score"
          value={`${Math.round(stats.average_score || 0)}%`}
          icon={BarChart3}
          color="bg-yellow-100 text-yellow-600"
          subtitle="Resume quality"
        />
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search candidates..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="hired">Hired</option>
              <option value="rejected">Rejected</option>
            </select>
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </button>
          </div>
        </div>
      </div>

      {/* Candidates Grid */}
      {filteredShortlisted.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredShortlisted.map((candidate) => (
            <CandidateCard key={candidate.id} candidate={candidate} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No candidates found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm ? 'Try adjusting your search terms' : 'No candidates have been shortlisted yet'}
          </p>
          <button
            onClick={handleAutoShortlist}
            className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
          >
            <BarChart3 className="h-5 w-5 mr-2" />
            Run Auto-Shortlist
          </button>
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center items-center space-x-2">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-gray-700">
            Page {currentPage} of {pagination.pages}
          </span>
          <button
            onClick={() => setCurrentPage(Math.min(pagination.pages, currentPage + 1))}
            disabled={currentPage === pagination.pages}
            className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Shortlist;