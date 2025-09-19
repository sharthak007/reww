import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const PaperCard = ({ paper, showActions = false, onAction }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'under_review':
        return 'bg-yellow-100 text-yellow-800';
      case 'submitted':
        return 'bg-blue-100 text-blue-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'published':
        return 'Published';
      case 'under_review':
        return 'Under Review';
      case 'submitted':
        return 'Submitted';
      case 'rejected':
        return 'Rejected';
      default:
        return status;
    }
  };

  return (
    <div 
      className="card interactive-card fade-in"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-academic-900 line-clamp-2 transition-colors duration-200 hover:text-primary-600">
          {paper.title}
        </h3>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium transition-all duration-200 ${getStatusColor(paper.status)} ${isHovered ? 'scale-105' : ''}`}>
            {getStatusText(paper.status)}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsLiked(!isLiked);
            }}
            className={`p-1 rounded-full transition-all duration-200 hover:scale-110 ${isLiked ? 'text-red-500' : 'text-academic-400 hover:text-red-400'}`}
          >
            {isLiked ? '❤️' : '🤍'}
          </button>
        </div>
      </div>

      <div className="mb-3">
        <p className="text-sm text-academic-600 mb-2">
          <span className="font-medium">Authors:</span> {paper.authors.join(', ')}
        </p>
        <p className="text-sm text-academic-600 mb-2">
          <span className="font-medium">Category:</span> {paper.category}
        </p>
        {paper.doi && (
          <p className="text-sm text-academic-600 mb-2">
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
            className="px-2 py-1 bg-academic-100 text-academic-700 text-xs rounded-md transition-all duration-200 hover:bg-primary-100 hover:text-primary-700 hover:scale-105 cursor-pointer"
            title={`Click to search for "${keyword}"`}
          >
            {keyword}
          </span>
        ))}
      </div>

      <div className="flex justify-between items-center text-sm text-academic-500">
        <div>
          <span className="font-medium">Submitted:</span> {new Date(paper.submissionDate).toLocaleDateString()}
        </div>
        {paper.publicationDate && (
          <div>
            <span className="font-medium">Published:</span> {new Date(paper.publicationDate).toLocaleDateString()}
          </div>
        )}
      </div>

      {paper.citationCount && (
        <div className="mt-2 text-sm text-academic-500">
          <span className="font-medium">Citations:</span> {paper.citationCount}
        </div>
      )}

      {showActions && (
        <div className="mt-4 pt-4 border-t border-academic-200">
          <div className="flex space-x-2">
            <button
              onClick={() => onAction('view', paper)}
              className="btn-outline text-sm flex-1"
            >
              View Details
            </button>
            {paper.status === 'submitted' && (
              <button
                onClick={() => onAction('review', paper)}
                className="btn-primary text-sm flex-1"
              >
                Start Review
              </button>
            )}
          </div>
        </div>
      )}

      {paper.status === 'published' && (
        <div className="mt-4 pt-4 border-t border-academic-200">
          <Link
            to={`/paper/${paper.id}`}
            className="btn-primary text-sm w-full text-center block"
          >
            View Full Paper
          </Link>
        </div>
      )}
    </div>
  );
};

export default PaperCard;
