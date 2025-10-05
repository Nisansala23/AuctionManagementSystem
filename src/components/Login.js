import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SOFT_WARM_SHADES, NEUTRALS } from '../colors';
import { getAuthStatus } from '../utils/auth'; // Re-use the utility function

const formContainerStyle = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  height: '80vh',
  flexDirection: 'column',
};

const formStyle = {
  backgroundColor: SOFT_WARM_SHADES.warmBlushPink,
  padding: '40px',
  borderRadius: '10px',
  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
  width: '350px',
  textAlign: 'center',
};

const inputStyle = {
  width: '100%',
  padding: '10px',
  margin: '10px 0',
  boxSizing: 'border-box',
  borderRadius: '5px',
  border: `1px solid ${NEUTRALS.samel}`,
  backgroundColor: NEUTRALS.ivory,
};

const buttonStyle = {
  backgroundColor: SOFT_WARM_SHADES.rust,
  color: 'white',
  padding: '10px 15px',
  border: 'none',
  borderRadius: '5px',
  cursor: 'pointer',
  marginTop: '20px',
  fontWeight: 'bold',
  transition: 'background-color 0.2s',
  width: '100%',
};

const Login = ({ onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      // Endpoint for login on your ASP.NET Core API
      const response = await fetch('https://localhost:7077/api/users/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        // The backend should return an object containing the JWT token.
        const result = await response.json(); 
        const token = result.token; // Assuming your API returns { token: "..." }

        if (token) {
          // 1. Store the token securely in local storage
          localStorage.setItem('token', token);
          
          // 2. Determine the user's role and status
          const authStatus = getAuthStatus(); 

          setMessage(`Login successful! Role: ${authStatus.role}`);
          
          // 3. Navigate the user to the default page (Auctions)
          setTimeout(() => navigate('/auctions'), 1000); 

          // 4. Reload the page to ensure the Navbar re-renders correctly with the new auth status
          // Note: In a real app, you'd update state via context, but a refresh is simplest for now.
          window.location.reload(); 

        } else {
          setMessage('Login failed: Token not received from server.');
        }

      } else {
        const errorData = await response.json();
        // The 'Message' or 'message' property from the C# response should contain the error
        const errorMessage = errorData.Message || errorData.message || 'Login failed.';
        setMessage(`Error: ${errorMessage}`);
      }
    } catch (error) {
      console.error('Network Error:', error);
      setMessage('An error occurred. Check your server connection.');
    }
  };

  return (
    <div style={formContainerStyle}>
      <form onSubmit={handleSubmit} style={formStyle}>
        <h2>Account Login</h2>
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          style={inputStyle}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          style={inputStyle}
          required
        />
        <button type="submit" style={buttonStyle}>Log In</button>
        {message && <p style={{ color: message.startsWith('Error') ? 'red' : 'green', marginTop: '15px' }}>{message}</p>}
      </form>
    </div>
  );
};

export default Login;
