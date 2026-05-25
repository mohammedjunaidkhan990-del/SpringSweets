import { createContext, useContext, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import axiosInstance from '../services/axiosInstance';
import Swal from 'sweetalert2';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();

  const [token, setToken] = useState(() => sessionStorage.getItem('token'));
  const [role, setRole] = useState(() => sessionStorage.getItem('role'));
  const [email, setEmail] = useState(() => sessionStorage.getItem('email'));

  const isAuthenticated = !!token;

  const login = useCallback(async (username, password) => {
    const res = await axiosInstance.post('/auth/login', { username, password });
    const jwt = res.data;
    const decoded = jwtDecode(jwt);
    const userRole = decoded.role;

    sessionStorage.setItem('token', jwt);
    sessionStorage.setItem('role', userRole);
    sessionStorage.setItem('email', username);

    setToken(jwt);
    setRole(userRole);
    setEmail(username);

    if (userRole === 'ADMIN') navigate('/admin/dashboard');
    else navigate('/user/home');
  }, [navigate]);

  const logout = useCallback(() => {
    sessionStorage.clear();
    setToken(null);
    setRole(null);
    setEmail(null);
    navigate('/login');
  }, [navigate]);

  return (
    <AuthContext.Provider value={{ token, role, email, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
