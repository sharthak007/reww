import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import PaperCard from '../components/PaperCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import { mockAPI } from '../data/mockData';

const AuthorDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('submissions');
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [uploadFormData, setUploadFormData] = useState({
    title: '',
    authors: '',
    abstract: '',
    keywords: '',
    category: '',
    wordCount: '',
    pdfFile: null
  });
  const [uploading, setUploading] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    loadAuthorPapers();
  }, []);

  const loadAuthorPapers = async () => {
    try {
      setLoading(true);
      // In a real app, this would filter by author ID
      const allPapers = await mockAPI.getAllPapers();
      // For demo, show papers where the current user is an author
      const authorPapers = allPapers.filter(paper => 
        paper.authors.some(author => author.includes(user.name.split(' ')[0]))
      );
      setPapers(authorPapers);
    } catch (error) {
      console.error('Error loading papers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadFormChange = (e) => {
    const { name, value, files } = e.target;
    setUploadFormData({
      ...uploadFormData,
      [name]: files ? files[0] : value
    });
  };

  const handleSubmitPaper = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      const paperData = {
        title: uploadFormData.title,
        authors: uploadFormData.authors.split(',').map(author => author.trim()),
        abstract: uploadFormData.abstract,
        keywords: uploadFormData.keywords.split(',').map(keyword => keyword.trim()),
        category: uploadFormData.category,
        wordCount: parseInt(uploadFormData.wordCount),
        submissionFee: 150,
        paymentStatus: 'pending'
      };

      const result = await mockAPI.submitPaper(paperData);
      if (result.success) {
        setAlert({ type: 'success', message: 'Paper submitted successfully!' });
        setShowUploadForm(false);
        setUploadFormData({
          title: '',
          authors: '',
          abstract: '',
          keywords: '',
          category: '',
          wordCount: '',
          pdfFile: null
        });
        loadAuthorPapers();
      } else {
        setAlert({ type: 'error', message: 'Failed to submit paper. Please try again.' });
      }
    } catch (error) {
      setAlert({ type: 'error', message: 'An error occurred while submitting the paper.' });
    } finally {
      setUploading(false);
    }
  };

  const handlePayment = async (paperId) => {
    try {
      // Simulate payment processing
      const paper = papers.find(p => p.id === paperId);
      if (paper) {
        paper.paymentStatus = 'paid';
        setAlert({ type: 'success', message: 'Payment processed successfully!' });
        loadAuthorPapers();
      }
    } catch (error) {
      setAlert({ type: 'error', message: 'Payment failed. Please try again.' });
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
        <LoadingSpinner size="lg" text="Loading your papers..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-academic-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-academic-900 mb-2">
            Author Dashboard
          </h1>
          <p className="text-academic-600">
            Welcome back, {user.name}. Manage your research paper submissions.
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

        {/* Action Buttons */}
        <div className="mb-8">
          <button
            onClick={() => setShowUploadForm(true)}
            className="btn-primary"
          >
            Submit New Paper
          </button>
        </div>

        {/* Upload Form Modal */}
        {showUploadForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-academic-900">Submit New Paper</h2>
                  <button
                    onClick={() => setShowUploadForm(false)}
                    className="text-academic-400 hover:text-academic-600"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSubmitPaper} className="space-y-4">
                  <div>
                    <label className="label">Paper Title</label>
                    <input
                      type="text"
                      name="title"
                      value={uploadFormData.title}
                      onChange={handleUploadFormChange}
                      className="input-field"
                      placeholder="Enter paper title"
                      required
                    />
                  </div>

                  <div>
                    <label className="label">Authors (comma-separated)</label>
                    <input
                      type="text"
                      name="authors"
                      value={uploadFormData.authors}
                      onChange={handleUploadFormChange}
                      className="input-field"
                      placeholder="Author 1, Author 2, Author 3"
                      required
                    />
                  </div>

                  <div>
                    <label className="label">Abstract</label>
                    <textarea
                      name="abstract"
                      value={uploadFormData.abstract}
                      onChange={handleUploadFormChange}
                      className="input-field h-32 resize-none"
                      placeholder="Enter paper abstract"
                      required
                    />
                  </div>

                  <div>
                    <label className="label">Keywords (comma-separated)</label>
                    <input
                      type="text"
                      name="keywords"
                      value={uploadFormData.keywords}
                      onChange={handleUploadFormChange}
                      className="input-field"
                      placeholder="keyword1, keyword2, keyword3"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="label">Category</label>
                      <select
                        name="category"
                        value={uploadFormData.category}
                        onChange={handleUploadFormChange}
                        className="input-field"
                        required
                      >
                        <option value="">Select category</option>
                        <option value="Computer Science">Computer Science</option>
                        <option value="Environmental Science">Environmental Science</option>
                        <option value="Biomedical Engineering">Biomedical Engineering</option>
                        <option value="Physics">Physics</option>
                        <option value="Mathematics">Mathematics</option>
                        <option value="Chemistry">Chemistry</option>
                      </select>
                    </div>

                    <div>
                      <label className="label">Word Count</label>
                      <input
                        type="number"
                        name="wordCount"
                        value={uploadFormData.wordCount}
                        onChange={handleUploadFormChange}
                        className="input-field"
                        placeholder="e.g., 5000"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label">PDF File</label>
                    <input
                      type="file"
                      name="pdfFile"
                      accept=".pdf"
                      onChange={handleUploadFormChange}
                      className="input-field"
                      required
                    />
                  </div>

                  <div className="bg-academic-50 p-4 rounded-lg">
                    <p className="text-sm text-academic-600">
                      <strong>Submission Fee:</strong> $150 (payable after submission)
                    </p>
                  </div>

                  <div className="flex space-x-4 pt-4">
                    <button
                      type="submit"
                      disabled={uploading}
                      className="btn-primary flex-1 disabled:opacity-50"
                    >
                      {uploading ? <LoadingSpinner size="sm" text="" /> : 'Submit Paper'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowUploadForm(false)}
                      className="btn-secondary flex-1"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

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
                Pending Payment ({stats.submitted})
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
                  {paper.publicationDate && (
                    <p className="text-sm text-academic-600 mb-1">
                      <span className="font-medium">Published:</span> {new Date(paper.publicationDate).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <p className="text-academic-700 text-sm mb-4 line-clamp-3">
                  {paper.abstract}
                </p>

                {paper.status === 'submitted' && paper.paymentStatus === 'pending' && (
                  <div className="pt-4 border-t border-academic-200">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-academic-600">
                        Submission fee: <strong>$150</strong>
                      </span>
                      <button
                        onClick={() => handlePayment(paper.id)}
                        className="btn-primary text-sm"
                      >
                        Pay Now
                      </button>
                    </div>
                  </div>
                )}

                {paper.status === 'submitted' && paper.paymentStatus === 'paid' && (
                  <div className="pt-4 border-t border-academic-200">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-green-600">
                        ✓ Payment completed
                      </span>
                      <span className="text-sm text-academic-500">
                        Awaiting review assignment
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'pending' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {papers.filter(paper => paper.status === 'submitted' && paper.paymentStatus === 'pending').map(paper => (
              <div key={paper.id} className="card">
                <h3 className="text-lg font-semibold text-academic-900 mb-3">
                  {paper.title}
                </h3>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-academic-600">
                      Submission fee: <strong>$150</strong>
                    </p>
                    <p className="text-xs text-academic-500">
                      Submitted on {new Date(paper.submissionDate).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handlePayment(paper.id)}
                    className="btn-primary"
                  >
                    Pay Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {papers.length === 0 && (
          <div className="text-center py-12">
            <div className="text-academic-400 text-lg mb-4">
              No papers submitted yet
            </div>
            <button
              onClick={() => setShowUploadForm(true)}
              className="btn-primary"
            >
              Submit Your First Paper
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthorDashboard;
