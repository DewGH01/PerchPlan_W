import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaYoutube, FaCheck, FaCertificate, FaHandshake } from 'react-icons/fa';

const Home = () => {
  return (
    <div className="home-container">
      {/* Background Image */}
      <div className="background-image"></div>
      
      {/* Glassmorphism Overlay */}
      <div className="glass-overlay"></div>
      
      {/* Header Panel */}
      <header className="home-header">
        <div className="home-logo">
          <h1>PerchPlan.lk</h1>
          <p>Crafting Excellence in Construction</p>
        </div>
        <nav>
          <ul>
            <li><Link to="/login" className="nav-link">Login</Link></li>
            <li><Link to="/signup" className="nav-link">Signup</Link></li>
            <li><Link to="/contact" className="nav-link">Contact</Link></li>
          </ul>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h2>Building Your</h2>
            <h1>Dreams to Reality</h1>
            <h3>HOW YOU WANT TO</h3>
          </div>
          <div className="hero-features">
            <div className="feature">
              <FaCheck className="feature-icon" />
              <span>On Time</span>
            </div>
            <div className="feature">
              <FaCertificate className="feature-icon" />
              <span>ISO Certified</span>
            </div>
            <div className="feature">
              <FaHandshake className="feature-icon" />
              <span>Trusted Local Partner</span>
            </div>
          </div>
          <Link to="/prediction-make" className="cta-button">Start Your Project</Link>
        </div>
      </section>

      {/* Main Content */}
      <main className="main-content">
        {/* About Us Section */}
        <section className="content-section">
          <div className="section-header">
            <span className="section-subtitle">WHO WE ARE</span>
            <h2 className="section-title">Construction Partner in Sri Lanka</h2>
          </div>
          <div className="about-content">
            <p>We transform visions into exceptional living spaces with precision engineering and artistic craftsmanship. As your trusted construction partner, we deliver projects that stand the test of time while reflecting your unique style.</p>
            <div className="stats-grid">
              <div className="stat-item">
                <h3>250+</h3>
                <p>Projects Completed</p>
              </div>
              <div className="stat-item">
                <h3>15+</h3>
                <p>Years Experience</p>
              </div>
              <div className="stat-item">
                <h3>98%</h3>
                <p>Client Satisfaction</p>
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="content-section">
          <div className="section-header">
            <span className="section-subtitle">OUR SERVICES</span>
            <h2 className="section-title">Comprehensive Construction Solutions</h2>
          </div>
          <div className="services-grid">
            <div className="service-card">
              <div className="service-icon">🏠</div>
              <h3>Residential Construction</h3>
              <p>Custom homes designed to your exact specifications with premium materials.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">🏢</div>
              <h3>Commercial Projects</h3>
              <p>Functional spaces that enhance productivity and reflect your brand.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">🔄</div>
              <h3>Renovations</h3>
              <p>Breathing new life into existing structures with innovative designs.</p>
            </div>
          </div>
        </section>

        {/* House Models Gallery Section */}
        <section className="models-section">
          <div className="section-header">
            <span className="section-subtitle">OUR CREATIONS</span>
            <h2 className="section-title">Featured House Models</h2>
          </div>
          <div className="models-gallery">
            <div className="model-card">
              <img 
                src="https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80" 
                alt="Modern Contemporary Home" 
              />
              <div className="model-info">
                <h3>Modern Contemporary</h3>
                <p>2000 sq.ft | 4 Bed | 3 Bath</p>
                <Link to="/house-models-view" className="model-button">View Details</Link>
              </div>
            </div>
            
            <div className="model-card">
              <img 
                src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80" 
                alt="Traditional Family Home" 
              />
              <div className="model-info">
                <h3>Traditional Family</h3>
                <p>1800 sq.ft | 3 Bed | 2 Bath</p>
                <Link to="/house-models-view" className="model-button">View Details</Link>
              </div>
            </div>
            
            <div className="model-card">
              <img 
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80" 
                alt="Luxury Villa" 
              />
              <div className="model-info">
                <h3>Luxury Villa</h3>
                <p>3500 sq.ft | 5 Bed | 4 Bath</p>
                <Link to="/house-models-view" className="model-button">View Details</Link>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Access Section */}
        <section className="quick-access-section">
          <h2>Quick Access</h2>
          <div className="quick-buttons">
            <Link to="/house-models-view" className="quick-button">
              <span>House Models</span>
            </Link>
            <Link to="/chatbot" className="quick-button">
              <span>Chatbot</span>
            </Link>
            <Link to="/view-contractors" className="quick-button">
              <span>Our Contractors</span>
            </Link>
            <Link to="/lands" className="quick-button">
              <span>Available Lands</span>
            </Link>
            <Link to="/add-estimation" className="quick-button">
              <span>Material Estimation</span>
            </Link>
            <Link to="/add-appointment" className="quick-button">
              <span>Book Consultation</span>
            </Link>
            <Link to="/houseplans" className="quick-button">
              <span>House Floor Plans</span>
            </Link>
            <Link to="/prediction-make" className="quick-button">
              <span>House Cost Estimation</span>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-content">
          <div className="footer-section about">
            <h3>PerchPlan.lk</h3>
            <p>Building dreams into reality with quality construction and innovative designs.</p>
            <div className="contact-info">
              <p>123 PerchPlan Street, Colombo</p>
              <p>Email: info@perchplan.lk</p>
              <p>Phone: +94 76 123 4567</p>
            </div>
          </div>
          
          <div className="footer-section links">
            <h3>Quick Links</h3>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/house-models-view">Projects</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/login">Client Portal</Link></li>
            </ul>
          </div>
          
          <div className="footer-section social">
            <h3>Connect With Us</h3>
            <div className="social-icons">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"><FaFacebook /></a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"><FaTwitter /></a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"><FaInstagram /></a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer"><FaLinkedin /></a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer"><FaYoutube /></a>
            </div>
            <div className="newsletter">
              <h4>Subscribe to Newsletter</h4>
              <form>
                <input type="email" placeholder="Your Email" />
                <button type="submit">Subscribe</button>
              </form>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; 2025 PerchPlan.lk | All Rights Reserved</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;