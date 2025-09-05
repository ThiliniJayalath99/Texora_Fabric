import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { submitFeedback, resetFeedback } from '../store/feedbackSlice';
import { useNotification } from '../hooks/useNotification';
import NoRecommendations from '../components/NoRecommendations';
import AIAgentRecommendations from '../components/AIAgentRecommendations';
import { useNavigate } from 'react-router-dom';

export default function Feedback() {
  const [message, setMessage] = useState('');
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error, success } = useSelector((state: RootState) => state.feedback);
  const { recommendations, garmentType, temperature, humidity, windSpeed } = useSelector((state: RootState) => state.recommendations);
  const { user } = useSelector((state: RootState) => state.user);
  const { showSuccess, showError } = useNotification();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      showError('Please enter your feedback.');
      return;
    }
    dispatch(submitFeedback({ message, recommendations, preferences: user?.preferences, garmentType, temperature, humidity, windSpeed }));
  };

  React.useEffect(() => {
    if (success) {
      showSuccess('Feedback submitted successfully!');
      dispatch(resetFeedback());
      setMessage('');
      navigate('/'); // Navigate to dashboard
    }
    if (error) {
      showError(error);
      dispatch(resetFeedback());
    }
  }, [success, error, dispatch, showSuccess, showError, navigate]);

  return (
    <div className="max-w-2xl mx-auto">
      {recommendations.length === 0 ? (
        <NoRecommendations />
      ) : (
        <>
          <div className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm rounded-lg shadow-md p-6 mt-8">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Submit Feedback</h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              We value your feedback. Please let us know if you have any suggestions or issues.
            </p>
            <form onSubmit={handleSubmit}>
              <textarea
                className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                rows={8}
                placeholder="Your feedback..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={loading}
              ></textarea>
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
