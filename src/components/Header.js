import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="bg-white shadow-sm border-b border-academic-200 sticky top-0 z-50 backdrop-blur-sm bg-white/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 hover-lift">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg">
              <span className="text-white font-bold text-sm">RP</span>
            </div>
            <span className="text-xl font-bold text-academic-900 transition-colors duration-200 hover:text-primary-600">Research Platform</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-8">
            <Link 
              to="/" 
              className="text-academic-600 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-all duration-200 hover:scale-105 relative group"
            >
              Published Papers
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary-600 transition-all duration-200 group-hover:w-full"></span>
            </Link>
            {user && (
              <>
                {user.role === 'author' && (
                  <Link 
                    to="/author-dashboard" 
                    className="text-academic-600 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-all duration-200 hover:scale-105 relative group"
                  >
                    Author Dashboard
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary-600 transition-all duration-200 group-hover:w-full"></span>
                  </Link>
                )}
                {user.role === 'reviewer' && (
                  <Link 
                    to="/reviewer-dashboard" 
                    className="text-academic-600 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-all duration-200 hover:scale-105 relative group"
                  >
                    Reviewer Dashboard
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary-600 transition-all duration-200 group-hover:w-full"></span>
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link 
                    to="/admin-dashboard" 
                    className="text-academic-600 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-all duration-200 hover:scale-105 relative group"
                  >
                    Admin Dashboard
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary-600 transition-all duration-200 group-hover:w-full"></span>
                  </Link>
                )}
              </>
            )}
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-academic-100 transition-colors duration-200"
          >
            <div className="w-6 h-6 flex flex-col justify-center space-y-1">
              <span className={`block h-0.5 w-6 bg-academic-600 transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`}></span>
              <span className={`block h-0.5 w-6 bg-academic-600 transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}></span>
              <span className={`block h-0.5 w-6 bg-academic-600 transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></span>
            </div>
          </button>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="text-sm text-academic-600">
                  Welcome, <span className="font-medium">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn-outline text-sm"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="btn-outline text-sm">
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-academic-200 bg-white slide-up">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link 
                to="/" 
                className="block px-3 py-2 text-academic-600 hover:text-primary-600 hover:bg-academic-50 rounded-md transition-colors duration-200"
                onClick={() => setIsMenuOpen(false)}
              >
                Published Papers
              </Link>
              {user && (
                <>
                  {user.role === 'author' && (
                    <Link 
                      to="/author-dashboard" 
                      className="block px-3 py-2 text-academic-600 hover:text-primary-600 hover:bg-academic-50 rounded-md transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Author Dashboard
                    </Link>
                  )}
                  {user.role === 'reviewer' && (
                    <Link 
                      to="/reviewer-dashboard" 
                      className="block px-3 py-2 text-academic-600 hover:text-primary-600 hover:bg-academic-50 rounded-md transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Reviewer Dashboard
                    </Link>
                  )}
                  {user.role === 'admin' && (
                    <Link 
                      to="/admin-dashboard" 
                      className="block px-3 py-2 text-academic-600 hover:text-primary-600 hover:bg-academic-50 rounded-md transition-colors duration-200"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header; 
