import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { NEUTRALS } from '../colors';

const centerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '80vh',
    fontSize: '1.5rem',
    color: NEUTRALS.chocolateBrown,
    flexDirection: 'column',
};

const Logout = () => {
    const navigate = useNavigate();

    useEffect(() => {
        // 1. Remove the JWT token from local storage
        localStorage.removeItem('token');

        // 2. Clear any cached user data if needed (not needed yet)

        // 3. Redirect the user to the main page or login page
        // Use a slight delay for the message to be visible
        const timer = setTimeout(() => {
            // Force a full page reload to ensure Navbar fully re-initializes 
            // the authentication state from scratch (no token).
            window.location.href = '/auctions'; 
        }, 1500);

        return () => clearTimeout(timer); // Cleanup the timer
    }, [navigate]);

    return (
        <div style={centerStyle}>
            <p>Logging out...</p>
            <p>You have been securely logged out of the Auction Management System.</p>
        </div>
    );
};

export default Logout;
