import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    const demoCredentials = {
      author: { email: 'author@example.com', password: 'password123' },
      reviewer: { email: 'reviewer@example.com', password: 'password123' },
      admin: { email: 'admin@example.com', password: 'password123' }
    };

    const credentials = demoCredentials[role];
    setFormData(credentials);
    setError('');

    try {
      const result = await login(credentials.email, credentials.password);
      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Demo login failed. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-academic-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-xl">RP</span>
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold text-academic-900">
          Sign in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-academic-600">
          Or{' '}
          <Link
            to="/register"
            className="font-medium text-primary-600 hover:text-primary-500"
          >
            create a new account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {error && (
            <Alert type="error" message={error} onClose={() => setError('')} />
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <div className="relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField('')}
                  className={`input-field pl-10 transition-all duration-200 ${focusedField === 'email' ? 'ring-2 ring-primary-500 border-primary-500' : ''}`}
                  placeholder="Enter your email"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-academic-400 transition-colors duration-200">
                  {/* Icon placeholder intentionally empty */}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField('')}
                  className={`input-field pl-10 pr-16 transition-all duration-200 ${focusedField === 'password' ? 'ring-2 ring-primary-500 border-primary-500' : ''}`}
                  placeholder="Enter your password"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-academic-400 transition-colors duration-200">
                  {/* Icon placeholder intentionally empty */}
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-primary-600 hover:text-primary-500 font-medium focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-academic-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-academic-900">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-primary-600 hover:text-primary-500">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <LoadingSpinner size="sm" text="" />
                    <span className="ml-2">Signing in...</span>
                  </div>
                ) : (
                  <span className="flex items-center justify-center">
                    <span>Sign in</span>
                    <span className="ml-2 transition-transform duration-200 group-hover:translate-x-1">→</span>
                  </span>
                )}
              </button>
            </div>
          </form>

          {/* Demo Login Section */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-academic-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-academic-500">Demo Accounts</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => handleDemoLogin('author')}
                className="w-full btn-secondary"
              >
                Demo as Author
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('reviewer')}
                className="w-full btn-secondary"
              >
                Demo as Reviewer
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('admin')}
                className="w-full btn-secondary"
              >
                Demo as Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
