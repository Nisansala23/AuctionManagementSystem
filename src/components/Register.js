import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SOFT_WARM_SHADES, NEUTRALS } from '../colors'; // Added NEUTRALS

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

const selectStyle = {
  ...inputStyle,
  appearance: 'none', // Remove default arrow on some browsers
};

const labelStyle = {
  display: 'block',
  textAlign: 'left',
  fontWeight: 'bold',
  marginTop: '15px',
  marginBottom: '5px',
  color: NEUTRALS.chocolateBrown,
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

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    // Set default role to Bidder
    role: 'Bidder', 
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
      // Use HTTP as discussed earlier, if HTTPS is still problematic
      const response = await fetch('https://localhost:7077/api/users/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage('Registration successful! Redirecting to login...');
        setTimeout(() => navigate('/login'), 1500); 
      } else {
        const errorData = await response.json();
        const errorMessage = errorData.Message || 'Registration failed due to server error.';
        setMessage(`Error: ${errorMessage}`);
      }
    } catch (error) {
      console.error('Error:', error);
      setMessage('An error occurred. Check your network connection.');
    }
  };

  return (
    <div style={formContainerStyle}>
      <form onSubmit={handleSubmit} style={formStyle}>
        <h2>Register Account</h2>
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
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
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
        
        <label htmlFor="role-select" style={labelStyle}>Registering as:</label>
        <select
          id="role-select"
          name="role"
          value={formData.role}
          onChange={handleChange}
          style={selectStyle}
          required
        >
          <option value="Bidder">Bidder (Buyer)</option>
          <option value="Seller">Seller (Creator)</option>
        </select>

        <button type="submit" style={buttonStyle}>Register</button>
        {message && <p style={{ color: message.startsWith('Error') ? 'red' : 'green', marginTop: '15px' }}>{message}</p>}
      </form>
    </div>
  );
};

export default Register;
