import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchUserProfile, logout } from '../store/userSlice';

export const useAuth = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { token, user, loading } = useSelector((state: RootState) => state.user);

  useEffect(() => {
    // Dispatch fetchUserProfile when token changes or on component mount
    if (token) {
      dispatch(fetchUserProfile());
    }
  }, [token, dispatch]);

  // Handle storage change for token (e.g., logout from another tab)
  useEffect(() => {
    const handleStorageChange = () => {
      const newToken = localStorage.getItem('token');
      if (token && !newToken) {
        // If token was present but now it's not, means logout from another tab
        dispatch(logout());
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [token, dispatch]);

  return { token, user, loading, fetchUser: () => dispatch(fetchUserProfile()) };
};
