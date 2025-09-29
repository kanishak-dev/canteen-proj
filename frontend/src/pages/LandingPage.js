import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  const linkStyle = {
    display: 'inline-block',
    padding: '2rem 4rem',
    margin: '1rem',
    fontSize: '1.5rem',
    textDecoration: 'none',
    color: 'white',
    backgroundColor: '#007bff',
    borderRadius: '8px',
    textAlign: 'center',
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
      <div>
        <h1>Welcome to the Canteen</h1>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: '2rem' }}>
          <Link to="/menu" style={linkStyle}>
            I am a Client
          </Link>
          <Link to="/login" style={linkStyle}>
            I am the Owner
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;