import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useJobs } from '../contexts/JobContext';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Briefcase, 
  MapPin, 
  DollarSign, 
  Calendar, 
  Users,
  FileText,
  BarChart3,
  Upload,
  Eye
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const JobDetails = () => {
  const { id } = useParams();
  const { fetchJob, deleteJob, loading } = useJobs();
  const [job, setJob] = useState(null);
  const [stats, setStats] = useState({});
  const [resumes, setResumes] = useState([]);
  const [shortlistStats, setShortlistStats] = useState({});

  useEffect(() => {
    loadJobDetails();
  }, [id]);

  const loadJobDetails = async () => {
    try {
      const jobData = await fetchJob(id);
      setJob(jobData);
      
      // Load additional data
      const [statsRes, resumesRes, shortlistRes] = await Promise.all([
        axios.get(`/api/jobs/${id}/stats`),
        axios.get(`/api/resumes?jobId=${id}&limit=5`),
        axios.get(`/api/shortlist/stats/${id}`)
      ]);

      setStats(statsRes.data);
      setResumes(resumesRes.data.resumes || []);
      setShortlistStats(shortlistRes.data);
    } catch (error) {
      console.error('Error loading job details:', error);
      toast.error('Failed to load job details');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this job posting?')) {
      try {
        await deleteJob(id);
        toast.success('Job deleted successfully');
        // Redirect to jobs list
        window.location.href = '/jobs';
      } catch (error) {
        toast.error('Failed to delete job');
      }
    }
  };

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

  if (!job) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Job not found</h3>
        <p className="text-gray-600 mb-6">The job you're looking for doesn't exist.</p>
        <Link
          to="/jobs"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Jobs
        </Link>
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
            <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
            <div className="flex items-center text-gray-600 mt-2">
              <Briefcase className="h-4 w-4 mr-2" />
              <span>{job.company}</span>
              {job.location && (
                <>
                  <MapPin className="h-4 w-4 ml-4 mr-2" />
                  <span>{job.location}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Link
            to={`/jobs/${id}/edit`}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Link>
          <button
            onClick={handleDelete}
            className="inline-flex items-center px-3 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Resumes"
          value={stats.total_resumes || 0}
          icon={FileText}
          color="bg-blue-100 text-blue-600"
          subtitle="All applications"
        />
        <StatCard
          title="Shortlisted"
          value={stats.shortlisted_resumes || 0}
          icon={Users}
          color="bg-green-100 text-green-600"
          subtitle="Selected candidates"
        />
        <StatCard
          title="Pending Review"
          value={stats.pending_resumes || 0}
          icon={Eye}
          color="bg-yellow-100 text-yellow-600"
          subtitle="Awaiting review"
        />
        <StatCard
          title="Average Score"
          value={`${Math.round(stats.average_score || 0)}%`}
          icon={BarChart3}
          color="bg-purple-100 text-purple-600"
          subtitle="Resume quality"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Job Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Job Description</h3>
            </div>
            <div className="p-6">
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Requirements</h3>
            </div>
            <div className="p-6">
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap">{job.requirements}</p>
              </div>
            </div>
          </div>

          {/* Recent Resumes */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Recent Resumes</h3>
                <Link
                  to={`/resumes?jobId=${id}`}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View all
                </Link>
              </div>
            </div>
            <div className="p-6">
              {resumes.length > 0 ? (
                <div className="space-y-4">
                  {resumes.map((resume) => (
                    <div key={resume.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{resume.original_name}</h4>
                        <p className="text-sm text-gray-600">
                          Uploaded by {resume.uploaded_by_name}
                        </p>
                        <div className="flex items-center mt-1">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            resume.status === 'shortlisted' 
                              ? 'bg-green-100 text-green-800'
                              : resume.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {resume.status}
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
                  <p className="text-gray-500 mb-4">No resumes uploaded yet</p>
                  <Link
                    to={`/resumes?jobId=${id}`}
                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Resumes
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Job Info */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Job Information</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Status</label>
                <p className={`mt-1 px-2 py-1 rounded-full text-xs font-medium inline-block ${
                  job.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {job.status}
                </p>
              </div>
              {job.salary_range && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Salary Range</label>
                  <p className="mt-1 text-gray-900">{job.salary_range}</p>
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-gray-600">Created</label>
                <p className="mt-1 text-gray-900">
                  {new Date(job.created_at).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Created By</label>
                <p className="mt-1 text-gray-900">{job.created_by_name}</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
            </div>
            <div className="p-6 space-y-3">
              <Link
                to={`/shortlist/${id}`}
                className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Users className="h-4 w-4 mr-2" />
                View Shortlist
              </Link>
              <Link
                to={`/resumes?jobId=${id}`}
                className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <FileText className="h-4 w-4 mr-2" />
                Manage Resumes
              </Link>
              <button className="w-full flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                <BarChart3 className="h-4 w-4 mr-2" />
                Auto-Shortlist
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetails;