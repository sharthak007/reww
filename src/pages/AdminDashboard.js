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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-academic-900 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-academic-600">
            Welcome back, {user.name}. Manage papers and reviewers.
          </p>
        </div>

        {/* Alert */}
        {alert && (
          <div className="mb-6">
            <Alert 
              type={alert.type} 
              message={alert.message} 
              onClose={() => setAlert(null)} 
            />
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <span className="text-blue-600 text-xl">📝</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-600">Submitted</p>
                <p className="text-2xl font-bold text-academic-900">{stats.submitted}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <span className="text-yellow-600 text-xl">👀</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-600">Under Review</p>
                <p className="text-2xl font-bold text-academic-900">{stats.under_review}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <span className="text-green-600 text-xl">✅</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-600">Published</p>
                <p className="text-2xl font-bold text-academic-900">{stats.published}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <span className="text-red-600 text-xl">❌</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-600">Rejected</p>
                <p className="text-2xl font-bold text-academic-900">{stats.rejected}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-academic-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('submissions')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'submissions'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-academic-500 hover:text-academic-700 hover:border-academic-300'
                }`}
              >
                All Submissions ({papers.length})
              </button>
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'pending'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-academic-500 hover:text-academic-700 hover:border-academic-300'
                }`}
              >
                Pending Assignment ({stats.submitted})
              </button>
              <button
                onClick={() => setActiveTab('review')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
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
              <div key={paper.id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-academic-900 line-clamp-2">
                    {paper.title}
                  </h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    paper.status === 'published' ? 'bg-green-100 text-green-800' :
                    paper.status === 'under_review' ? 'bg-yellow-100 text-yellow-800' :
                    paper.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {paper.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <div className="mb-3">
                  <p className="text-sm text-academic-600 mb-1">
                    <span className="font-medium">Authors:</span> {paper.authors.join(', ')}
                  </p>
                  <p className="text-sm text-academic-600 mb-1">
                    <span className="font-medium">Category:</span> {paper.category}
                  </p>
                  <p className="text-sm text-academic-600 mb-1">
                    <span className="font-medium">Submitted:</span> {new Date(paper.submissionDate).toLocaleDateString()}
                  </p>
                  {paper.doi && (
                    <p className="text-sm text-academic-600 mb-1">
                      <span className="font-medium">DOI:</span> {paper.doi}
                    </p>
                  )}
                </div>

                <p className="text-academic-700 text-sm mb-4 line-clamp-3">
                  {paper.abstract}
                </p>

                <div className="flex flex-wrap gap-1 mb-4">
                  {paper.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-academic-100 text-academic-700 text-xs rounded-md"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>

                {paper.assignedReviewers && (
                  <div className="pt-4 border-t border-academic-200">
                    <p className="text-sm text-academic-600 mb-2">
                      <span className="font-medium">Assigned Reviewers:</span> {paper.assignedReviewers.length}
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
              <div key={paper.id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-academic-900 line-clamp-2">
                    {paper.title}
                  </h3>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    PENDING ASSIGNMENT
                  </span>
                </div>

                <div className="mb-3">
                  <p className="text-sm text-academic-600 mb-1">
                    <span className="font-medium">Authors:</span> {paper.authors.join(', ')}
                  </p>
                  <p className="text-sm text-academic-600 mb-1">
                    <span className="font-medium">Category:</span> {paper.category}
                  </p>
                  <p className="text-sm text-academic-600 mb-1">
                    <span className="font-medium">Submitted:</span> {new Date(paper.submissionDate).toLocaleDateString()}
                  </p>
                </div>

                <p className="text-academic-700 text-sm mb-4 line-clamp-3">
                  {paper.abstract}
                </p>

                <div className="pt-4 border-t border-academic-200">
                  <button
                    onClick={() => {
                      setSelectedPaper(paper);
                      setShowAssignModal(true);
                    }}
                    className="btn-primary w-full"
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
              <div key={paper.id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-academic-900 line-clamp-2">
                    {paper.title}
                  </h3>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    UNDER REVIEW
                  </span>
                </div>

                <div className="mb-3">
                  <p className="text-sm text-academic-600 mb-1">
                    <span className="font-medium">Authors:</span> {paper.authors.join(', ')}
                  </p>
                  <p className="text-sm text-academic-600 mb-1">
                    <span className="font-medium">Category:</span> {paper.category}
                  </p>
                  <p className="text-sm text-academic-600 mb-1">
                    <span className="font-medium">Submitted:</span> {new Date(paper.submissionDate).toLocaleDateString()}
                  </p>
                  {paper.reviewDeadline && (
                    <p className="text-sm text-academic-600 mb-1">
                      <span className="font-medium">Review Deadline:</span> {new Date(paper.reviewDeadline).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <p className="text-academic-700 text-sm mb-4 line-clamp-3">
                  {paper.abstract}
                </p>

                {paper.assignedReviewers && (
                  <div className="mb-4">
                    <p className="text-sm text-academic-600 mb-2">
                      <span className="font-medium">Assigned Reviewers:</span> {paper.assignedReviewers.length}
                    </p>
                  </div>
                )}

                <div className="pt-4 border-t border-academic-200">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handlePublishPaper(paper.id)}
                      className="btn-primary flex-1"
                    >
                      Publish Paper
                    </button>
                    <button
                      onClick={() => {
                        setSelectedPaper(paper);
                        setShowAssignModal(true);
                      }}
                      className="btn-outline flex-1"
                    >
                      Assign More Reviewers
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty States */}
        {activeTab === 'pending' && papers.filter(p => p.status === 'submitted').length === 0 && (
          <div className="text-center py-12">
            <div className="text-academic-400 text-lg mb-4">
              No papers pending assignment
            </div>
            <p className="text-academic-500">
              All submitted papers have been assigned reviewers.
            </p>
          </div>
        )}

        {activeTab === 'review' && papers.filter(p => p.status === 'under_review').length === 0 && (
          <div className="text-center py-12">
            <div className="text-academic-400 text-lg mb-4">
              No papers under review
            </div>
            <p className="text-academic-500">
              Papers under review will appear here.
            </p>
          </div>
        )}

        {/* Assign Reviewer Modal */}
        {showAssignModal && selectedPaper && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-academic-900">Assign Reviewer</h2>
                  <button
                    onClick={() => setShowAssignModal(false)}
                    className="text-academic-400 hover:text-academic-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="mb-6 p-4 bg-academic-50 rounded-lg">
                  <h3 className="font-semibold text-academic-900 mb-2">{selectedPaper.title}</h3>
                  <p className="text-sm text-academic-600">
                    <span className="font-medium">Category:</span> {selectedPaper.category}
                  </p>
                </div>

                <div className="mb-6">
                  <label className="label">Select Reviewer</label>
                  <select
                    value={selectedReviewer}
                    onChange={(e) => setSelectedReviewer(e.target.value)}
                    className="input-field"
                  >
                    <option value="">Choose a reviewer</option>
                    {reviewers.map(reviewer => (
                      <option key={reviewer.id} value={reviewer.id}>
                        {reviewer.name} - {reviewer.affiliation}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex space-x-4">
                  <button
                    onClick={handleAssignReviewer}
                    disabled={assigning || !selectedReviewer}
                    className="btn-primary flex-1 disabled:opacity-50"
                  >
                    {assigning ? <LoadingSpinner size="sm" text="" /> : 'Assign Reviewer'}
                  </button>
                  <button
                    onClick={() => setShowAssignModal(false)}
                    className="btn-secondary flex-1"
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
