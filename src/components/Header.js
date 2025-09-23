import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll for header style
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(prev => !prev);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  // Role-based navigation items
  const getNavItems = () => {
    const items = [
      { to: '/', label: 'Published Papers', icon: '📄' }
    ];

    if (user) {
      switch (user.role) {
        case 'author':
          items.push({ to: '/author-dashboard', label: 'Author Dashboard', icon: '✍️' });
          break;
        case 'reviewer':
          items.push({ to: '/reviewer-dashboard', label: 'Reviewer Dashboard', icon: '🔍' });
          break;
        case 'admin':
          items.push({ to: '/admin-dashboard', label: 'Admin Dashboard', icon: '⚙️' });
          break;
        default:
          break;
      }
    }

    return items;
  };

  // ✅ INLINE STYLES
  const styles = {
    header: {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      background: isScrolled ? 'rgba(255, 255, 255, 0.98)' : 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      boxShadow: isScrolled ? '0 4px 20px rgba(0, 0, 0, 0.08)' : '0 1px 10px rgba(0, 0, 0, 0.05)',
      borderBottom: '1px solid rgba(226, 232, 240, 0.6)',
      zIndex: 1000,
      transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      padding: '0 1.5rem',
    },
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: 0,
    },
    headerContent: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      height: '70px',
      gap: '2rem',
    },
    logo: {
      display: 'flex',
      alignItems: 'center',
      textDecoration: 'none',
      transition: 'transform 0.2s ease',
    },
    logoWrapper: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
    },
    logoIcon: {
      width: '40px',
      height: '40px',
      background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontWeight: 700,
      fontSize: '1rem',
      boxShadow: '0 4px 15px rgba(79, 70, 229, 0.2)',
      transition: 'all 0.3s ease',
    },
    logoBrand: {
      display: 'flex',
      flexDirection: 'column',
    },
    logoTitle: {
      fontSize: '1.25rem',
      fontWeight: 700,
      color: '#1e293b',
      margin: 0,
      letterSpacing: '-0.2px',
    },
    logoSubtitle: {
      fontSize: '0.75rem',
      color: '#64748b',
      fontWeight: 500,
      letterSpacing: '0.5px',
    },
    desktopNav: {
      display: 'flex',
      alignItems: 'center',
    },
    navList: {
      display: 'flex',
      listStyle: 'none',
      margin: 0,
      padding: 0,
      gap: '2rem',
    },
    navLink: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      textDecoration: 'none',
      color: '#475569',
      fontWeight: 500,
      padding: '6px 8px',
      borderRadius: '6px',
      transition: 'all 0.3s ease',
      fontSize: '0.95rem',
      position: 'relative',
    },
    navIcon: {
      fontSize: '1.1rem',
    },
    userMenu: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    userInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    userGreeting: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
    },
    welcome: {
      fontSize: '0.875rem',
      color: '#64748b',
    },
    userName: {
      fontSize: '0.95rem',
      fontWeight: 600,
      color: '#1e293b',
    },
    authButtons: {
      display: 'flex',
      gap: '0.75rem',
      alignItems: 'center',
    },
    btn: {
      padding: '8px 16px',
      border: 'none',
      borderRadius: '8px',
      fontWeight: 600,
      cursor: 'pointer',
      textDecoration: 'none',
      transition: 'all 0.3s ease',
      fontSize: '0.9rem',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    btnSecondary: {
      background: 'transparent',
      color: '#4f46e5',
      border: '2px solid #e0e7ff',
    },
    btnPrimary: {
      background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
      color: 'white',
      border: 'none',
      boxShadow: '0 2px 6px rgba(79, 70, 229, 0.2)',
    },
    menuToggle: {
      display: 'none',
      flexDirection: 'column',
      justifyContent: 'space-around',
      width: '32px',
      height: '32px',
      background: 'transparent',
      border: 'none',
      cursor: 'pointer',
      padding: 0,
      borderRadius: '6px',
    },
    bar: {
      width: '100%',
      height: '3px',
      background: '#374151',
      borderRadius: '2px',
      transition: 'all 0.3s ease',
    },
    mobileBackdrop: {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'rgba(0, 0, 0, 0.4)',
      zIndex: 1000,
      backdropFilter: 'blur(4px)',
    },
    mobileMenu: {
      position: 'fixed',
      top: '70px',
      left: 0,
      width: '100%',
      background: 'white',
      padding: '2rem 1.5rem',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
      zIndex: 1001,
      animation: 'slideDown 0.3s ease forwards',
    },
    mobileNavList: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
    },
    mobileNavLink: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '1rem',
      background: '#f8fafc',
      borderRadius: '12px',
      textDecoration: 'none',
      color: '#1e293b',
      fontWeight: 500,
      fontSize: '1.1rem',
      transition: 'all 0.2s ease',
      border: '1px solid #e2e8f0',
    },
    mobileAuthSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
    },
    mobileBtn: {
      width: '100%',
      maxWidth: '250px',
      margin: '0 auto',
      padding: '12px',
      fontSize: '1rem',
    },
  };

  // Hover styles (applied conditionally)
  const getNavLinkHoverStyle = (isHovered) => ({
    color: isHovered ? '#4f46e5' : '#475569',
    background: isHovered ? 'rgba(79, 70, 229, 0.05)' : 'transparent',
    transform: isHovered ? 'translateY(-1px)' : 'translateY(0)',
  });

  const [navLinkHover, setNavLinkHover] = useState(null);

  return (
    <header style={styles.header} role="banner" aria-label="Main site navigation">
      <div style={styles.container}>
        <div style={styles.headerContent}>
          {/* Logo */}
          <Link 
            to="/" 
            style={styles.logo}
            aria-label="Research Platform Home"
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={styles.logoWrapper}>
              <div style={styles.logoIcon}>
                <span style={{ fontWeight: 700, fontSize: '1rem' }}>RP</span>
              </div>
              <div style={styles.logoBrand}>
                <h1 style={styles.logoTitle}>Research Platform</h1>
                <span style={styles.logoSubtitle}>Academic Publishing</span>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav style={styles.desktopNav} role="navigation" aria-label="Main menu">
            <ul style={styles.navList}>
              {getNavItems().map((item, index) => (
                <li key={index}>
                  <Link 
                    to={item.to}
                    style={{
                      ...styles.navLink,
                      ...getNavLinkHoverStyle(navLinkHover === index),
                    }}
                    onMouseEnter={() => setNavLinkHover(index)}
                    onMouseLeave={() => setNavLinkHover(null)}
                    onClick={closeMenu}
                  >
                    <span style={styles.navIcon}>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* User Menu */}
          <div style={styles.userMenu}>
            {user ? (
              <div style={styles.userInfo}>
                <div style={styles.userGreeting}>
                  <span style={styles.welcome}>Welcome,</span>
                  <span style={styles.userName}>{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  style={{
                    ...styles.btn,
                    ...styles.btnSecondary,
                    padding: '6px 12px',
                    fontSize: '0.875rem',
                  }}
                  aria-label="Logout"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div style={styles.authButtons}>
                <Link 
                  to="/login" 
                  style={{
                    ...styles.btn,
                    ...styles.btnSecondary,
                  }}
                  onClick={closeMenu}
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  style={{
                    ...styles.btn,
                    ...styles.btnPrimary,
                  }}
                  onClick={closeMenu}
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            style={{
              ...styles.menuToggle,
              display: window.innerWidth <= 768 ? 'flex' : 'none',
            }}
            onClick={toggleMenu}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            <span style={styles.bar}></span>
            <span style={styles.bar}></span>
            <span style={styles.bar}></span>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <>
            <div 
              style={styles.mobileBackdrop}
              onClick={closeMenu}
              aria-hidden="true"
            ></div>
            <div 
              id="mobile-menu" 
              style={styles.mobileMenu}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile menu"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <nav>
                  <ul style={styles.mobileNavList}>
                    {getNavItems().map((item, index) => (
                      <li key={index} style={{ marginBottom: '1rem' }}>
                        <Link 
                          to={item.to}
                          style={styles.mobileNavLink}
                          onClick={closeMenu}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#f1f5f9';
                            e.currentTarget.style.borderColor = '#cbd5e1';
                            e.currentTarget.style.transform = 'translateX(4px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#f8fafc';
                            e.currentTarget.style.borderColor = '#e2e8f0';
                            e.currentTarget.style.transform = 'translateX(0)';
                          }}
                        >
                          <span style={{ fontSize: '1.2rem' }}>{item.icon}</span>
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>

                {user ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{
                      textAlign: 'center',
                      padding: '1rem',
                      background: '#f8fafc',
                      borderRadius: '12px',
                    }}>
                      <span style={{
                        fontSize: '1.1rem',
                        fontWeight: 600,
                        color: '#1e293b',
                      }}>Welcome, {user.name}</span>
                    </div>
                    <button
                      onClick={handleLogout}
                      style={{
                        ...styles.btn,
                        ...styles.btnSecondary,
                        ...styles.mobileBtn,
                      }}
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <div style={styles.mobileAuthSection}>
                    <Link 
                      to="/login" 
                      style={{
                        ...styles.btn,
                        ...styles.btnSecondary,
                        ...styles.mobileBtn,
                      }}
                      onClick={closeMenu}
                    >
                      Login
                    </Link>
                    <Link 
                      to="/register" 
                      style={{
                        ...styles.btn,
                        ...styles.btnPrimary,
                        ...styles.mobileBtn,
                      }}
                      onClick={closeMenu}
                    >
                      Register
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
