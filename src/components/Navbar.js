// src/components/Navbar.js

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BLUES, SOFT_WARM_SHADES } from '../colors'; // <-- Assuming you have a colors.js file
import { getAuthStatus } from '../utils/auth'; // <-- This will be a new file

const navbarStyle = {
  backgroundColor: BLUES.softNavy,
  padding: '1rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  color: '#fff',
};

const navLinksStyle = {
  display: 'flex',
  gap: '20px',
};

const navLinkStyle = {
  color: SOFT_WARM_SHADES.peach,
  textDecoration: 'none',
  fontSize: '1rem',
  fontWeight: 'bold',
};

const Navbar = () => {
  const [auth, setAuth] = useState({ isLoggedIn: false, role: null });

  useEffect(() => {
    // This effect runs whenever the component mounts or the auth status changes
    const status = getAuthStatus();
    setAuth(status);
  }, []);

  return (
    <nav style={navbarStyle}>
      <Link to="/" style={{ ...navLinkStyle, fontSize: '1.5rem' }}>AuctionApp</Link>
      <div style={navLinksStyle}>
        {auth.isLoggedIn ? (
          <>
            {/* Links for any logged-in user */}
            <Link to="/auctions" style={navLinkStyle}>Auctions</Link>
            
            {/* Conditional links for a Seller */}
            {auth.role === 'Seller' && (
              <Link to="/auctions/create" style={navLinkStyle}>Create Auction</Link>
            )}

            {/* Conditional links for a Bidder */}
            {auth.role === 'Bidder' && (
              <Link to="/mybids" style={navLinkStyle}>My Bids</Link>
            )}

            {/* Conditional links for an Admin */}
            {auth.role === 'Admin' && (
              <Link to="/admin/dashboard" style={navLinkStyle}>Admin Dashboard</Link>
            )}

            {/* Logout link for all logged-in users */}
            <Link to="/logout" style={navLinkStyle}>Logout</Link>
          </>
        ) : (
          <>
            {/* Links for a logged-out user */}
            <Link to="/auctions" style={navLinkStyle}>Auctions</Link>
            <Link to="/login" style={navLinkStyle}>Login</Link>
            <Link to="/register" style={navLinkStyle}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;