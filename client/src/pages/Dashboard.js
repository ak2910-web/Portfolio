import React from 'react';
import { useQuery } from 'react-query';
import { motion } from 'framer-motion';
import {
  FileText,
  Briefcase,
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Upload
} from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
  const { data: resumeStats } = useQuery('resumeStats', async () => {
    const response = await axios.get('/api/resumes/stats/overview');
    return response.data;
  });

  const { data: jobStats } = useQuery('jobStats', async () => {
    const response = await axios.get('/api/jobs/stats/overview');
    return response.data;
  });

  const { data: recentResumes } = useQuery('recentResumes', async () => {
    const response = await axios.get('/api/resumes?limit=5');
    return response.data.resumes;
  });

  const { data: recentJobs } = useQuery('recentJobs', async () => {
    const response = await axios.get('/api/jobs?limit=5');
    return response.data.jobs;
  });

  const stats = [
    {
      name: 'Total Resumes',
      value: resumeStats?.totalResumes || 0,
      icon: FileText,
      color: 'bg-blue-500',
      change: '+12%',
      changeType: 'positive'
    },
    {
      name: 'Active Jobs',
      value: jobStats?.activeJobs || 0,
      icon: Briefcase,
      color: 'bg-green-500',
      change: '+8%',
      changeType: 'positive'
    },
    {
      name: 'Shortlisted',
      value: 24,
      icon: Users,
      color: 'bg-purple-500',
      change: '+15%',
      changeType: 'positive'
    },
    {
      name: 'Match Rate',
      value: '87%',
      icon: TrendingUp,
      color: 'bg-orange-500',
      change: '+3%',
      changeType: 'positive'
    }
  ];

  const quickActions = [
    {
      name: 'Upload Resume',
      description: 'Add new resumes to the system',
      icon: Upload,
      href: '/resumes',
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      name: 'Create Job',
      description: 'Post a new job opening',
      icon: Briefcase,
      href: '/jobs',
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      name: 'View Shortlist',
      description: 'Review shortlisted candidates',
      icon: Users,
      href: '/shortlist',
      color: 'bg-purple-500 hover:bg-purple-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here's what's happening with your recruitment process.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="bg-white overflow-hidden shadow rounded-lg"
            >
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className={`p-3 rounded-md ${stat.color}`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        {stat.name}
                      </dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {stat.value}
                        </div>
                        <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                          stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {stat.change}
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <motion.div
                key={action.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Link
                  to={action.href}
                  className={`relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-500 rounded-lg shadow hover:shadow-md transition-shadow`}
                >
                  <div>
                    <span className={`rounded-lg inline-flex p-3 ${action.color} text-white`}>
                      <Icon className="h-6 w-6" />
                    </span>
                  </div>
                  <div className="mt-8">
                    <h3 className="text-lg font-medium">
                      <span className="absolute inset-0" />
                      {action.name}
                    </h3>
                    <p className="mt-2 text-sm text-gray-500">
                      {action.description}
                    </p>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Resumes */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Recent Resumes
            </h3>
            <div className="flow-root">
              <ul className="-mb-8">
                {recentResumes?.slice(0, 5).map((resume, index) => (
                  <li key={resume._id}>
                    <div className="relative pb-8">
                      {index !== 4 && (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      )}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                            resume.status === 'parsed' ? 'bg-green-500' : 
                            resume.status === 'processing' ? 'bg-yellow-500' : 'bg-red-500'
                          }`}>
                            {resume.status === 'parsed' ? (
                              <CheckCircle className="h-5 w-5 text-white" />
                            ) : resume.status === 'processing' ? (
                              <Clock className="h-5 w-5 text-white" />
                            ) : (
                              <AlertCircle className="h-5 w-5 text-white" />
                            )}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-500">
                              <span className="font-medium text-gray-900">
                                {resume.parsedData?.personalInfo?.name || resume.originalName}
                              </span>
                              {' '}uploaded a resume
                            </p>
                            <p className="text-xs text-gray-400">
                              {new Date(resume.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              resume.status === 'parsed' ? 'bg-green-100 text-green-800' :
                              resume.status === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {resume.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6">
              <Link
                to="/resumes"
                className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                View all resumes
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Jobs */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Recent Jobs
            </h3>
            <div className="flow-root">
              <ul className="-mb-8">
                {recentJobs?.slice(0, 5).map((job, index) => (
                  <li key={job._id}>
                    <div className="relative pb-8">
                      {index !== 4 && (
                        <span
                          className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                          aria-hidden="true"
                        />
                      )}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                            job.status === 'active' ? 'bg-green-500' : 
                            job.status === 'paused' ? 'bg-yellow-500' : 'bg-red-500'
                          }`}>
                            <Briefcase className="h-5 w-5 text-white" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-500">
                              <span className="font-medium text-gray-900">
                                {job.title}
                              </span>
                              {' '}at {job.company?.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              {new Date(job.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              job.status === 'active' ? 'bg-green-100 text-green-800' :
                              job.status === 'paused' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {job.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-6">
              <Link
                to="/jobs"
                className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
              >
                View all jobs
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;