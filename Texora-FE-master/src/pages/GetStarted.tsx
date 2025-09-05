import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const GetStarted = () => (
  <div className="flex items-center justify-center h-full">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
      <motion.div 
        className="text-center lg:text-left"
        initial={{ opacity: 0, x: -100 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-5xl font-bold text-gray-900 dark:text-white leading-tight">
          Discover the Perfect Fabric, Every Time.
        </h1>
        <p className="mt-6 text-lg text-gray-600 dark:text-gray-300">
          Texora helps you choose the ideal fabric for your projects based on your needs and preferences. Say goodbye to guesswork and hello to beautiful, sustainable creations.
        </p>
        <Link to="/register">
          <motion.button 
            className="mt-8 px-8 py-3 text-lg font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 shadow-lg"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Get Started for Free
          </motion.button>
        </Link>
      </motion.div>
      <div className="hidden lg:grid grid-cols-2 gap-1">
        <motion.img 
          src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=334&q=80"
          alt="T-shirt"
          className="rounded-lg shadow-lg"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        />
        <motion.img 
          src="https://images.unsplash.com/photo-1556157382-97eda2d62296?ixlib=rb-1.2.1&auto=format&fit=crop&w=334&q=80"
          alt="Hoodie 1"
          className="rounded-lg shadow-lg mt-2"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        />
        <motion.img 
          src="https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-1.2.1&auto=format&fit=crop&w=334&q=80"
          alt="Jeans"
          className="rounded-lg shadow-lg"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        />
        <motion.img 
          src="https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?ixlib=rb-1.2.1&auto=format&fit=crop&w=334&q=80"
          alt="Hoodie 2"
          className="rounded-lg shadow-lg mt-2"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
        />
      </div>
    </div>
  </div>
);

export default GetStarted;
