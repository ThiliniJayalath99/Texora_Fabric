import { useNavigate } from 'react-router-dom';
import { FiLogOut } from 'react-icons/fi';

const Logout = () => {
  const nav = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('storage'));
    nav('/login');
  };

  return (
    <button onClick={handleLogout} className="relative group">
      <FiLogOut className="text-gray-600 dark:text-gray-300 w-6 h-6" />
      <span className="absolute bottom-full mb-2 hidden group-hover:block bg-gray-700 text-white text-xs rounded py-1 px-2">
        Logout
      </span>
    </button>
  );
};

export default Logout;
