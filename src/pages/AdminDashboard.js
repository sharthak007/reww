import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import PaperCard from '../components/PaperCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import { mockAPI, mockUsers } from '../data/mockData';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('submissions');
  const [papers, setPapers] = useState([]);
  const [reviewers, setReviewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [selectedReviewer, setSelectedReviewer] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const allPapers = await mockAPI.getAllPapers();
      setPapers(allPapers);
      
      // Get reviewers
      const reviewerUsers = mockUsers.filter(u => u.role === 'reviewer');
      setReviewers(reviewerUsers);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignReviewer = async () => {
    if (!selectedPaper || !selectedReviewer) return;

    setAssigning(true);
    try {
      const result = await mockAPI.assignReviewer(selectedPaper.id, parseInt(selectedReviewer));
      if (result.success) {
        setAlert({ type: 'success', message: 'Reviewer assigned successfully!' });
        setShowAssignModal(false);
        setSelectedPaper(null);
        setSelectedReviewer('');
        loadAdminData();
      } else {
        setAlert({ type: 'error', message: result.error || 'Failed to assign reviewer' });
      }
    } catch (error) {
      setAlert({ type: 'error', message: 'An error occurred while assigning reviewer' });
    } finally {
      setAssigning(false);
    }
  };

  const handlePublishPaper = async (paperId) => {
    try {
      const result = await mockAPI.publishPaper(paperId);
      if (result.success) {
        setAlert({ type: 'success', message: 'Paper published successfully!' });
        loadAdminData();
      } else {
        setAlert({ type: 'error', message: result.error || 'Failed to publish paper' });
      }
    } catch (error) {
      setAlert({ type: 'error', message: 'An error occurred while publishing paper' });
    }
  };

  const getStatusStats = () => {
    const stats = {
      submitted: papers.filter(p => p.status === 'submitted').length,
      under_review: papers.filter(p => p.status === 'under_review').length,
      published: papers.filter(p => p.status === 'published').length,
      rejected: papers.filter(p => p.status === 'rejected').length
    };
    return stats;
  };

  const stats = getStatusStats();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading admin data..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-academic-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-academic-900 mb-3 leading-tight">
            Admin Dashboard
          </h1>
          <p className="text-academic-600 text-lg">
            Welcome back, <span className="font-medium">{user.name}</span>. Manage submissions and reviewer assignments with precision.
          </p>
        </div>

        {/* Alert */}
        {alert && (
          <div className="mb-8">
            <Alert 
              type={alert.type} 
              message={alert.message} 
              onClose={() => setAlert(null)} 
            />
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <div className="bg-white rounded-xl shadow-sm border border-academic-200 p-6 transition-all duration-300 hover:shadow-md">
            <div className="flex items-center">
              <div className="p-3 bg-blue-50 rounded-xl">
                <span className="text-blue-600 text-xl">📝</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-500 uppercase tracking-wide">Submitted</p>
                <p className="text-3xl font-bold text-academic-900 mt-1">{stats.submitted}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-academic-200 p-6 transition-all duration-300 hover:shadow-md">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-50 rounded-xl">
                <span className="text-yellow-600 text-xl">👀</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-500 uppercase tracking-wide">Under Review</p>
                <p className="text-3xl font-bold text-academic-900 mt-1">{stats.under_review}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-academic-200 p-6 transition-all duration-300 hover:shadow-md">
            <div className="flex items-center">
              <div className="p-3 bg-green-50 rounded-xl">
                <span className="text-green-600 text-xl">✅</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-500 uppercase tracking-wide">Published</p>
                <p className="text-3xl font-bold text-academic-900 mt-1">{stats.published}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-academic-200 p-6 transition-all duration-300 hover:shadow-md">
            <div className="flex items-center">
              <div className="p-3 bg-red-50 rounded-xl">
                <span className="text-red-600 text-xl">❌</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-500 uppercase tracking-wide">Rejected</p>
                <p className="text-3xl font-bold text-academic-900 mt-1">{stats.rejected}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-academic-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('submissions')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'submissions'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-academic-500 hover:text-academic-700 hover:border-academic-300'
                }`}
              >
                All Submissions ({papers.length})
              </button>
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'pending'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-academic-500 hover:text-academic-700 hover:border-academic-300'
                }`}
              >
                Pending Assignment ({stats.submitted})
              </button>
              <button
                onClick={() => setActiveTab('review')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === 'review'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-academic-500 hover:text-academic-700 hover:border-academic-300'
                }`}
              >
                Under Review ({stats.under_review})
              </button>
            </nav>
          </div>
        </div>

        {/* Papers List */}
        {activeTab === 'submissions' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {papers.map(paper => (
              <div key={paper.id} className="bg-white rounded-xl shadow-sm border border-academic-200 p-6 hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-academic-900 line-clamp-2 leading-tight">
                    {paper.title}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    paper.status === 'published' ? 'bg-green-100 text-green-800' :
                    paper.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                    paper.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {paper.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <div className="mb-4 space-y-2">
                  <div className="flex items-center">
                    <span className="font-medium text-academic-700 text-sm w-20">Authors:</span>
                    <span className="text-sm text-academic-600">{paper.authors.join(', ')}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-academic-700 text-sm w-20">Category:</span>
                    <span className="text-sm text-academic-600">{paper.category}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-academic-700 text-sm w-20">Submitted:</span>
                    <span className="text-sm text-academic-600">{new Date(paper.submissionDate).toLocaleDateString()}</span>
                  </div>
                  {paper.doi && (
                    <div className="flex items-center">
                      <span className="font-medium text-academic-700 text-sm w-20">DOI:</span>
                      <span className="text-sm text-academic-600">{paper.doi}</span>
                    </div>
                  )}
                </div>

                <div className="mb-5">
                  <p className="text-academic-700 text-sm leading-relaxed line-clamp-3">
                    {paper.abstract}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 mb-5">
                  {paper.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-academic-100 text-academic-700 text-xs rounded-full font-medium"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>

                {paper.assignedReviewers && (
                  <div className="pt-4 border-t border-academic-200">
                    <p className="text-sm text-academic-600">
                      <span className="font-medium">Assigned Reviewers:</span> <span className="font-semibold">{paper.assignedReviewers.length}</span>
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pending Assignment */}
        {activeTab === 'pending' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {papers.filter(paper => paper.status === 'submitted').map(paper => (
              <div key={paper.id} className="bg-white rounded-xl shadow-sm border border-academic-200 p-6 hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-academic-900 line-clamp-2 leading-tight">
                    {paper.title}
                  </h3>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    PENDING ASSIGNMENT
                  </span>
                </div>

                <div className="mb-4 space-y-2">
                  <div className="flex items-center">
                    <span className="font-medium text-academic-700 text-sm w-20">Authors:</span>
                    <span className="text-sm text-academic-600">{paper.authors.join(', ')}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-academic-700 text-sm w-20">Category:</span>
                    <span className="text-sm text-academic-600">{paper.category}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-academic-700 text-sm w-20">Submitted:</span>
                    <span className="text-sm text-academic-600">{new Date(paper.submissionDate).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="mb-5">
                  <p className="text-academic-700 text-sm leading-relaxed line-clamp-3">
                    {paper.abstract}
                  </p>
                </div>

                <div className="pt-4 border-t border-academic-200">
                  <button
                    onClick={() => {
                      setSelectedPaper(paper);
                      setShowAssignModal(true);
                    }}
                    className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                  >
                    Assign Reviewer
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Under Review */}
        {activeTab === 'review' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {papers.filter(paper => paper.status === 'under_review').map(paper => (
              <div key={paper.id} className="bg-white rounded-xl shadow-sm border border-academic-200 p-6 hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-academic-900 line-clamp-2 leading-tight">
                    {paper.title}
                  </h3>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    UNDER REVIEW
                  </span>
                </div>

                <div className="mb-4 space-y-2">
                  <div className="flex items-center">
                    <span className="font-medium text-academic-700 text-sm w-24">Authors:</span>
                    <span className="text-sm text-academic-600">{paper.authors.join(', ')}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-academic-700 text-sm w-24">Category:</span>
                    <span className="text-sm text-academic-600">{paper.category}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-academic-700 text-sm w-24">Submitted:</span>
                    <span className="text-sm text-academic-600">{new Date(paper.submissionDate).toLocaleDateString()}</span>
                  </div>
                  {paper.reviewDeadline && (
                    <div className="flex items-center">
                      <span className="font-medium text-academic-700 text-sm w-24">Deadline:</span>
                      <span className="text-sm text-academic-600">{new Date(paper.reviewDeadline).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                <div className="mb-5">
                  <p className="text-academic-700 text-sm leading-relaxed line-clamp-3">
                    {paper.abstract}
                  </p>
                </div>

                {paper.assignedReviewers && (
                  <div className="mb-5">
                    <p className="text-sm text-academic-600">
                      <span className="font-medium">Assigned Reviewers:</span> <span className="font-semibold">{paper.assignedReviewers.length}</span>
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-academic-200">
                  <div className="flex space-x-3">
                    <button
                      onClick={() => handlePublishPaper(paper.id)}
                      className="flex-1 py-3 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                    >
                      Publish Paper
                    </button>
                    <button
                      onClick={() => {
                        setSelectedPaper(paper);
                        setShowAssignModal(true);
                      }}
                      className="flex-1 py-3 px-4 bg-academic-200 hover:bg-academic-300 text-academic-700 font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-academic-500 focus:ring-offset-2"
                    >
                      Assign More
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty States */}
        {activeTab === 'pending' && papers.filter(p => p.status === 'submitted').length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-academic-200">
            <div className="text-academic-300 text-6xl mb-4">
              🎯
            </div>
            <h3 className="text-xl font-semibold text-academic-700 mb-2">
              All Papers Assigned
            </h3>
            <p className="text-academic-500 max-w-md mx-auto">
              All submitted papers have been assigned to reviewers. Check back later for new submissions.
            </p>
          </div>
        )}

        {activeTab === 'review' && papers.filter(p => p.status === 'under_review').length === 0 && (
          <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-academic-200">
            <div className="text-academic-300 text-6xl mb-4">
              📊
            </div>
            <h3 className="text-xl font-semibold text-academic-700 mb-2">
              No Papers Under Review
            </h3>
            <p className="text-academic-500 max-w-md mx-auto">
              Papers currently under review will appear here. You can assign reviewers to pending papers.
            </p>
          </div>
        )}

        {/* Assign Reviewer Modal */}
        {showAssignModal && selectedPaper && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-md w-full shadow-2xl">
              <div className="p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-academic-900">Assign Reviewer</h2>
                  <button
                    onClick={() => setShowAssignModal(false)}
                    className="text-academic-400 hover:text-academic-600 hover:bg-academic-100 rounded-full p-2 transition-colors duration-200"
                  >
                    ✕
                  </button>
                </div>

                <div className="mb-8 p-5 bg-academic-50 rounded-xl border border-academic-200">
                  <h3 className="font-semibold text-academic-900 text-lg mb-3">{selectedPaper.title}</h3>
                  <div className="grid grid-cols-1 gap-3 text-sm">
                    <div>
                      <span className="font-medium text-academic-700">Authors:</span>
                      <p className="text-academic-600 mt-1">{selectedPaper.authors.join(', ')}</p>
                    </div>
                    <div>
                      <span className="font-medium text-academic-700">Category:</span>
                      <p className="text-academic-600 mt-1">{selectedPaper.category}</p>
                    </div>
                    <div>
                      <span className="font-medium text-academic-700">Submitted:</span>
                      <p className="text-academic-600 mt-1">{new Date(selectedPaper.submissionDate).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-academic-700 mb-2">Select Reviewer</label>
                  <select
                    value={selectedReviewer}
                    onChange={(e) => setSelectedReviewer(e.target.value)}
                    className="w-full px-4 py-3 border border-academic-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors duration-200"
                  >
                    <option value="">Choose a reviewer</option>
                    {reviewers.map(reviewer => (
                      <option key={reviewer.id} value={reviewer.id}>
                        {reviewer.name} - {reviewer.affiliation}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-xs text-academic-500">
                    Select an appropriate reviewer based on their expertise and current workload.
                  </p>
                </div>

                <div className="flex space-x-4">
                  <button
                    onClick={handleAssignReviewer}
                    disabled={assigning || !selectedReviewer}
                    className="flex-1 py-3 px-4 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 flex items-center justify-center"
                  >
                    {assigning ? (
                      <span className="flex items-center">
                        <LoadingSpinner size="sm" text="" />
                        <span className="ml-2">Assigning...</span>
                      </span>
                    ) : 'Assign Reviewer'}
                  </button>
                  <button
                    onClick={() => setShowAssignModal(false)}
                    className="flex-1 py-3 px-4 bg-academic-200 hover:bg-academic-300 text-academic-700 font-medium rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-academic-500 focus:ring-offset-2"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
