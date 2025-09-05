import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSun, FiMoon } from 'react-icons/fi';

const ThemeToggle = () => {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (prefersDark) {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <motion.button
      onClick={toggleTheme}
      className="relative w-16 h-8 flex items-center rounded-full p-1 cursor-pointer bg-gray-200 dark:bg-gray-700"
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        className="absolute w-6 h-6 bg-white rounded-full shadow-md"
        initial={false}
        animate={{ x: theme === 'light' ? 2 : 34 }}
        transition={{ type: 'spring', stiffness: 700, damping: 30 }}
      />
      <FiSun className="absolute left-2 text-yellow-500" />
      <FiMoon className="absolute right-2 text-gray-400" />
    </motion.button>
  );
};

export default ThemeToggle;
