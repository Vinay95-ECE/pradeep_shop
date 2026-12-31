import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

const Logout: React.FC = () => {
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const doLogout = async () => {
      await logout();
      navigate('/login', { replace: true });
    };
    doLogout();
  }, [logout, navigate]);

  return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-600 dark:text-gray-300">Logging out...</p>
    </div>
  );
};

export default Logout;
