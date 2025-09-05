import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { FaFemale, FaMale, FaUserCircle } from 'react-icons/fa';

export default function ProfileAvatar() {
  const { token, user, loading } = useAuth();
  const [showPopup, setShowPopup] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (avatarRef.current && !avatarRef.current.contains(event.target as Node)) {
        setShowPopup(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (loading || !token || !user) {
    return null; // Or a loading spinner
  }

  return (
    <div className="relative" ref={avatarRef}>
      <button
        className="flex items-center space-x-2 focus:outline-none"
        onClick={() => setShowPopup(!showPopup)}
      >
        {user.gender === 'male' ? (
          <FaMale data-testid="male-icon" className="text-3xl text-blue-600 dark:text-blue-300" />
        ) : user.gender === 'female' ? (
          <FaFemale data-testid="female-icon" className="text-3xl text-pink-600 dark:text-pink-300" />
        ) : (
          <FaUserCircle data-testid="generic-icon" className="text-3xl text-gray-600 dark:text-gray-300" />
        )}
        <span className="hidden md:block text-gray-800 dark:text-white">{user.name}</span>
      </button>

      {showPopup && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-700 rounded-md shadow-lg py-2 z-40">
          <div className="px-4 py-2 text-sm text-gray-700 dark:text-gray-200">
            <p className="font-bold">{user.name}</p>
            <p>{user.email}</p>
            <p>Gender: {user.gender}</p>
            <p>Age: {user.age}</p>
          </div>
          <div className="border-t border-gray-200 dark:border-gray-600 my-1"></div>
        </div>
      )}
    </div>
    );

  }
