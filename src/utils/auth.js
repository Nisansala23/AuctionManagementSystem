import { jwtDecode } from 'jwt-decode';

export const getAuthStatus = () => {
  const token = localStorage.getItem('token');

  if (!token) {
    return { isLoggedIn: false, role: null };
  }

  try {
    const decodedToken = jwtDecode(token);
    
    // --- FIX IS HERE ---
    // 1. Try the standard, short JWT claim for role ('role')
    let userRole = decodedToken.role;
    
    // 2. If not found, fall back to the long Microsoft schema URI
    if (!userRole) {
        userRole = decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    }
    // --- END FIX ---
    
    // Check if the token has expired
    const isTokenExpired = decodedToken.exp * 1000 < Date.now();
    if (isTokenExpired) {
      localStorage.removeItem('token');
      return { isLoggedIn: false, role: null };
    }

    // Since the role value is a string, we check if it's truthy
    return { isLoggedIn: true, role: userRole }; 
    
  } catch (error) {
    // Handle invalid token
    console.error('Invalid token or decoding failed:', error);
    localStorage.removeItem('token');
    return { isLoggedIn: false, role: null };
  }
};
