import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import PaperCard from '../components/PaperCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import { mockAPI } from '../data/mockData';

const ReviewerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('assigned');
  const [assignedPapers, setAssignedPapers] = useState([]);
  const [completedReviews, setCompletedReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [reviewFormData, setReviewFormData] = useState({
    rating: '',
    recommendation: '',
    comments: ''
  });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    loadReviewerData();
  }, []);

  const loadReviewerData = async () => {
    try {
      setLoading(true);
      
      // Get assigned papers
      const allPapers = await mockAPI.getAllPapers();
      const assigned = allPapers.filter(paper => 
        paper.assignedReviewers && paper.assignedReviewers.includes(user.id)
      );
      setAssignedPapers(assigned);

      // Get completed reviews
      const reviews = await mockAPI.getReviewsByReviewer(user.id);
      setCompletedReviews(reviews);
    } catch (error) {
      console.error('Error loading reviewer data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartReview = (paper) => {
    setSelectedPaper(paper);
    setReviewFormData({
      rating: '',
      recommendation: '',
      comments: ''
    });
    setShowReviewForm(true);
  };

  const handleReviewFormChange = (e) => {
    setReviewFormData({
      ...reviewFormData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);

    try {
      const reviewData = {
        paperId: selectedPaper.id,
        reviewerId: user.id,
        reviewerName: user.name,
        rating: parseInt(reviewFormData.rating),
        recommendation: reviewFormData.recommendation,
        comments: reviewFormData.comments
      };

      const result = await mockAPI.submitReview(reviewData);
      if (result.success) {
        setAlert({ type: 'success', message: 'Review submitted successfully!' });
        setShowReviewForm(false);
        setSelectedPaper(null);
        loadReviewerData();
      } else {
        setAlert({ type: 'error', message: 'Failed to submit review. Please try again.' });
      }
    } catch (error) {
      setAlert({ type: 'error', message: 'An error occurred while submitting the review.' });
    } finally {
      setSubmittingReview(false);
    }
  };

  const getReviewStats = () => {
    const stats = {
      assigned: assignedPapers.length,
      completed: completedReviews.length,
      pending: assignedPapers.filter(paper => 
        !completedReviews.some(review => review.paperId === paper.id)
      ).length
    };
    return stats;
  };

  const stats = getReviewStats();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading your assignments..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-academic-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-academic-900 mb-2">
            Reviewer Dashboard
          </h1>
          <p className="text-academic-600">
            Welcome back, {user.name}. Manage your review assignments.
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <span className="text-blue-600 text-xl">📋</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-600">Assigned</p>
                <p className="text-2xl font-bold text-academic-900">{stats.assigned}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <span className="text-yellow-600 text-xl">⏳</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-600">Pending</p>
                <p className="text-2xl font-bold text-academic-900">{stats.pending}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <span className="text-green-600 text-xl">✅</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-academic-600">Completed</p>
                <p className="text-2xl font-bold text-academic-900">{stats.completed}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-academic-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('assigned')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'assigned'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-academic-500 hover:text-academic-700 hover:border-academic-300'
                }`}
              >
                Assigned Papers ({stats.assigned})
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'completed'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-academic-500 hover:text-academic-700 hover:border-academic-300'
                }`}
              >
                Completed Reviews ({stats.completed})
              </button>
            </nav>
          </div>
        </div>

        {/* Assigned Papers */}
        {activeTab === 'assigned' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {assignedPapers.map(paper => {
              const isCompleted = completedReviews.some(review => review.paperId === paper.id);
              const review = completedReviews.find(review => review.paperId === paper.id);
              
              return (
                <div key={paper.id} className="card">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold text-academic-900 line-clamp-2">
                      {paper.title}
                    </h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      isCompleted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {isCompleted ? 'REVIEWED' : 'PENDING'}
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

                  {isCompleted && review && (
                    <div className="pt-4 border-t border-academic-200">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-academic-600">Your Review:</span>
                        <span className="text-sm text-academic-500">
                          Rating: {review.rating}/5
                        </span>
                      </div>
                      <p className="text-sm text-academic-600 mb-2">
                        Recommendation: <span className="font-medium capitalize">
                          {review.recommendation.replace('_', ' ')}
                        </span>
                      </p>
                      <p className="text-sm text-academic-700 line-clamp-2">
                        {review.comments}
                      </p>
                    </div>
                  )}

                  {!isCompleted && (
                    <div className="pt-4 border-t border-academic-200">
                      <button
                        onClick={() => handleStartReview(paper)}
                        className="btn-primary w-full"
                      >
                        Start Review
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Completed Reviews */}
        {activeTab === 'completed' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {completedReviews.map(review => {
              const paper = assignedPapers.find(p => p.id === review.paperId);
              if (!paper) return null;

              return (
                <div key={review.id} className="card">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold text-academic-900 line-clamp-2">
                      {paper.title}
                    </h3>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      COMPLETED
                    </span>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm text-academic-600 mb-1">
                      <span className="font-medium">Authors:</span> {paper.authors.join(', ')}
                    </p>
                    <p className="text-sm text-academic-600 mb-1">
                      <span className="font-medium">Submitted:</span> {new Date(paper.submissionDate).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-academic-600 mb-1">
                      <span className="font-medium">Review Submitted:</span> {new Date(review.submittedDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-academic-200">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-academic-600">Your Rating:</span>
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <span
                            key={i}
                            className={`text-lg ${i < review.rating ? 'text-yellow-400' : 'text-academic-300'}`}
                          >
                            ★
                          </span>
                        ))}
                        <span className="ml-2 text-sm text-academic-600">({review.rating}/5)</span>
                      </div>
                    </div>
                    
                    <p className="text-sm text-academic-600 mb-2">
                      <span className="font-medium">Recommendation:</span> 
                      <span className="ml-1 capitalize">{review.recommendation.replace('_', ' ')}</span>
                    </p>
                    
                    <div className="mt-3">
                      <p className="text-sm font-medium text-academic-600 mb-1">Comments:</p>
                      <p className="text-sm text-academic-700 bg-academic-50 p-3 rounded-lg">
                        {review.comments}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty States */}
        {activeTab === 'assigned' && assignedPapers.length === 0 && (
          <div className="text-center py-12">
            <div className="text-academic-400 text-lg mb-4">
              No papers assigned for review
            </div>
            <p className="text-academic-500">
              You will be notified when new papers are assigned to you.
            </p>
          </div>
        )}

        {activeTab === 'completed' && completedReviews.length === 0 && (
          <div className="text-center py-12">
            <div className="text-academic-400 text-lg mb-4">
              No completed reviews yet
            </div>
            <p className="text-academic-500">
              Your completed reviews will appear here.
            </p>
          </div>
        )}

        {/* Review Form Modal */}
        {showReviewForm && selectedPaper && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-academic-900">Submit Review</h2>
                  <button
                    onClick={() => setShowReviewForm(false)}
                    className="text-academic-400 hover:text-academic-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="mb-6 p-4 bg-academic-50 rounded-lg">
                  <h3 className="font-semibold text-academic-900 mb-2">{selectedPaper.title}</h3>
                  <p className="text-sm text-academic-600 mb-1">
                    <span className="font-medium">Authors:</span> {selectedPaper.authors.join(', ')}
                  </p>
                  <p className="text-sm text-academic-600">
                    <span className="font-medium">Category:</span> {selectedPaper.category}
                  </p>
                </div>

                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <div>
                    <label className="label">Overall Rating (1-5)</label>
                    <select
                      name="rating"
                      value={reviewFormData.rating}
                      onChange={handleReviewFormChange}
                      className="input-field"
                      required
                    >
                      <option value="">Select rating</option>
                      <option value="1">1 - Poor</option>
                      <option value="2">2 - Below Average</option>
                      <option value="3">3 - Average</option>
                      <option value="4">4 - Good</option>
                      <option value="5">5 - Excellent</option>
                    </select>
                  </div>

                  <div>
                    <label className="label">Recommendation</label>
                    <select
                      name="recommendation"
                      value={reviewFormData.recommendation}
                      onChange={handleReviewFormChange}
                      className="input-field"
                      required
                    >
                      <option value="">Select recommendation</option>
                      <option value="accept">Accept</option>
                      <option value="accept_with_revisions">Accept with Minor Revisions</option>
                      <option value="reject_with_revisions">Reject with Major Revisions</option>
                      <option value="reject">Reject</option>
                    </select>
                  </div>

                  <div>
                    <label className="label">Detailed Comments</label>
                    <textarea
                      name="comments"
                      value={reviewFormData.comments}
                      onChange={handleReviewFormChange}
                      className="input-field h-32 resize-none"
                      placeholder="Provide detailed feedback on the paper's strengths, weaknesses, and suggestions for improvement..."
                      required
                    />
                  </div>

                  <div className="flex space-x-4 pt-4">
                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="btn-primary flex-1 disabled:opacity-50"
                    >
                      {submittingReview ? <LoadingSpinner size="sm" text="" /> : 'Submit Review'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReviewForm(false)}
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
      </div>
    </div>
  );
};

export default ReviewerDashboard;
