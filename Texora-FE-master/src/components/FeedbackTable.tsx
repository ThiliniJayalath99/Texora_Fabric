import React, { useEffect, useState } from 'react';
import { Feedback, Recommendation } from '../types';
import api, { deleteFeedback } from '../lib/api';
import { useNotification } from '../hooks/useNotification';
import ConfirmationModal from './ConfirmationModal';

interface FeedbackTableProps {
  // No props needed for now, as it will fetch its own data
}

const FeedbackTable: React.FC<FeedbackTableProps> = () => {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // You can make this configurable
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [feedbackToDeleteId, setFeedbackToDeleteId] = useState<string | null>(null);
  const { showSuccess, showError } = useNotification();

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/feedback/me');
      setFeedbacks(response.data);
    } catch (err) {
      setError('Failed to fetch feedbacks.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const handleDelete = (feedbackId: string) => {
    setFeedbackToDeleteId(feedbackId);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (feedbackToDeleteId) {
      try {
        await deleteFeedback(feedbackToDeleteId);
        showSuccess('Feedback deleted successfully!');
        fetchFeedbacks(); // Refresh the list
      } catch (err: any) {
        showError(err.message || 'Failed to delete feedback.');
      } finally {
        setIsConfirmModalOpen(false);
        setFeedbackToDeleteId(null);
      }
    }
  };

  const handleCancelDelete = () => {
    setIsConfirmModalOpen(false);
    setFeedbackToDeleteId(null);
  };

  // Calculate pagination values
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = feedbacks.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(feedbacks.length / itemsPerPage);

  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  if (loading) {
    return <div className="text-center py-4">Loading feedbacks...</div>;
  }

  if (error) {
    return <div className="text-center py-4 text-red-500">Error: {error}</div>;
  }

  if (feedbacks.length === 0) {
    return <div className="text-center py-4 text-gray-500">No feedbacks submitted yet.</div>;
  }

  return (
    <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">All Feedbacks</h2>
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-700">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Message</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Recommendations</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Garment Type</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Temperature (°C)</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Humidity (%)</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Wind Speed (m/s)</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Preferences</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Submitted At</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {currentItems.map((feedback) => (
            <tr key={feedback.id}>
              <td className="px-6 py-4 whitespace-pre-wrap text-sm text-gray-900 dark:text-gray-200">{feedback.message}</td>
              <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-200">
                {feedback.recommendations && feedback.recommendations.length > 0 ? (
                  <ul className="list-disc list-inside">
                    {feedback.recommendations.map((rec, index) => (
                      <li key={index}>{rec.fabric} ({rec.fiber}, {rec.weave})</li>
                    ))}
                  </ul>
                ) : (
                  'N/A'
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{feedback.garmentType || 'N/A'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{feedback.temperature !== undefined ? feedback.temperature.toFixed(1) : 'N/A'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{feedback.humidity !== undefined ? feedback.humidity.toFixed(1) : 'N/A'}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200">{feedback.windSpeed !== undefined ? feedback.windSpeed.toFixed(1) : 'N/A'}</td>
              <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-200">
                {feedback.preferences ? (
                  <>
                    {feedback.preferences.preferred_fibers && feedback.preferences.preferred_fibers.length > 0 && (
                      <p>Fibers: {feedback.preferences.preferred_fibers.join(', ')}</p>
                    )}
                    {feedback.preferences.preferred_weaves && feedback.preferences.preferred_weaves.length > 0 && (
                      <p>Weaves: {feedback.preferences.preferred_weaves.join(', ')}</p>
                    )}
                  </>
                ) : (
                  'N/A'
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(feedback.created_at).toLocaleString()}</td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                  onClick={() => handleDelete(feedback.id)}
                  className="text-red-600 hover:text-red-900"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-between items-center mt-4">
        <button
          onClick={() => paginate(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-4 py-2 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md disabled:opacity-50"
        >
          Previous
        </button>
        <span className="text-gray-700 dark:text-gray-200">
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => paginate(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-4 py-2 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-md disabled:opacity-50"
        >
          Next
        </button>
      </div>

      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        message="Are you sure you want to delete this feedback? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
      />
    </div>
  );
};

export default FeedbackTable;
