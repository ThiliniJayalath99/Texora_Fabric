import React from 'react';

const NoRecommendations: React.FC = () => (
  <div className="text-center py-12">
    <img
      src="data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280' class='mx-auto h-12 w-12'%3e%3cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' /%3e%3c/svg%3e"
      alt="No recommendations"
      className="mx-auto h-24 w-24 text-gray-400"
    />
    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
      No recommendations
    </h3>
    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
      Get started by selecting your preferences and climate conditions.
    </p>
  </div>
);

export default NoRecommendations;
