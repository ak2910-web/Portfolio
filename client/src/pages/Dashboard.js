import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useJobs } from '../contexts/JobContext';
import { 
  Briefcase, 
  FileText, 
  Users, 
  TrendingUp, 
  Plus,
  Eye,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const { jobs, fetchJobs, loading } = useJobs();
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalResumes: 0,
    shortlistedCandidates: 0,
    pendingReviews: 0
  });
  const [recentResumes, setRecentResumes] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch jobs
      await fetchJobs();
      
      // Fetch dashboard stats
      const [resumesRes, shortlistRes] = await Promise.all([
        axios.get('/api/resumes?limit=5'),
        axios.get('/api/shortlist/stats')
      ]);

      setRecentResumes(resumesRes.data.resumes || []);
      
      // Calculate stats
      const totalResumes = resumesRes.data.pagination?.total || 0;
      const shortlistedCandidates = shortlistRes.data?.shortlisted_count || 0;
      const pendingReviews = resumesRes.data.resumes?.filter(r => r.status === 'pending').length || 0;

      setStats({
        totalJobs: jobs.length,
        totalResumes,
        shortlistedCandidates,
        pendingReviews
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'shortlisted':
        return 'text-green-600 bg-green-100';
      case 'reviewed':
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
      case 'rejected':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }) => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {trend && (
            <p className={`text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend > 0 ? '+' : ''}{trend}% from last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}!</p>
        </div>
        <div className="flex space-x-3">
          <Link
            to="/jobs"
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            <Eye className="h-4 w-4 mr-2" />
            View All Jobs
          </Link>
          <Link
            to="/jobs"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Job
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Jobs"
          value={stats.totalJobs}
          icon={Briefcase}
          color="bg-blue-100 text-blue-600"
          trend={12}
        />
        <StatCard
          title="Total Resumes"
          value={stats.totalResumes}
          icon={FileText}
          color="bg-green-100 text-green-600"
          trend={8}
        />
        <StatCard
          title="Shortlisted"
          value={stats.shortlistedCandidates}
          icon={Users}
          color="bg-purple-100 text-purple-600"
          trend={15}
        />
        <StatCard
          title="Pending Review"
          value={stats.pendingReviews}
          icon={Clock}
          color="bg-yellow-100 text-yellow-600"
          trend={-5}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Jobs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Job Postings</h3>
              <Link
                to="/jobs"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View all
              </Link>
            </div>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : jobs.length > 0 ? (
              <div className="space-y-4">
                {jobs.slice(0, 5).map((job) => (
                  <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{job.title}</h4>
                      <p className="text-sm text-gray-600">{job.company}</p>
                      <p className="text-xs text-gray-500">
                        {job.resume_count || 0} resumes • {job.shortlisted_count || 0} shortlisted
                      </p>
                    </div>
                    <Link
                      to={`/jobs/${job.id}`}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      View
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No jobs created yet</p>
                <Link
                  to="/jobs"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Create your first job
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent Resumes */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Resumes</h3>
              <Link
                to="/resumes"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View all
              </Link>
            </div>
          </div>
          <div className="p-6">
            {recentResumes.length > 0 ? (
              <div className="space-y-4">
                {recentResumes.slice(0, 5).map((resume) => (
                  <div key={resume.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{resume.original_name}</h4>
                      <p className="text-sm text-gray-600">
                        {resume.job_title || 'No job assigned'}
                      </p>
                      <div className="flex items-center mt-1">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(resume.status)}`}>
                          {getStatusIcon(resume.status)}
                          <span className="ml-1 capitalize">{resume.status}</span>
                        </span>
                        {resume.score > 0 && (
                          <span className="ml-2 text-xs text-gray-500">
                            Score: {resume.score}%
                          </span>
                        )}
                      </div>
                    </div>
                    <Link
                      to={`/resumes`}
                      className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      View
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No resumes uploaded yet</p>
                <Link
                  to="/resumes"
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Upload resumes
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/jobs"
              className="flex items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <Briefcase className="h-8 w-8 text-blue-600 mr-4" />
              <div>
                <h4 className="font-medium text-gray-900">Create Job Posting</h4>
                <p className="text-sm text-gray-600">Post a new job opening</p>
              </div>
            </Link>
            <Link
              to="/resumes"
              className="flex items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
            >
              <FileText className="h-8 w-8 text-green-600 mr-4" />
              <div>
                <h4 className="font-medium text-gray-900">Upload Resumes</h4>
                <p className="text-sm text-gray-600">Add candidate resumes</p>
              </div>
            </Link>
            <Link
              to="/shortlist"
              className="flex items-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <BarChart3 className="h-8 w-8 text-purple-600 mr-4" />
              <div>
                <h4 className="font-medium text-gray-900">View Analytics</h4>
                <p className="text-sm text-gray-600">Check shortlisting stats</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;