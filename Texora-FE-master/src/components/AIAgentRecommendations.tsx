import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { getAIAgentRecommendations } from "../lib/api";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";

interface AIAgentRecommendationsProps {
  cardData: any[];
}

const AIAgentRecommendations: React.FC<AIAgentRecommendationsProps> = ({
  cardData,
}) => {
  const [recommendations, setRecommendations] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getAIAgentRecommendations(cardData);
        setRecommendations(data);
      } catch (err) {
        setError("Failed to fetch AI recommendations.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (cardData && cardData.length > 0) {
      fetchRecommendations();
    }
  }, [cardData]);

  if (loading) {
    return (
      <div className="text-center py-4">Loading AI recommendations...</div>
    );
  }

  if (error) {
    return <div className="text-center py-4 text-red-500">{error}</div>;
  }

  if (!recommendations) {
    return (
      <div className="text-center py-4 text-gray-500">
        No AI recommendations available.
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mt-8">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        AI Recommendations
      </h2>
      <div className="prose dark:prose-invert">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw, rehypeSanitize]}
        >
          {recommendations}
        </ReactMarkdown>
      </div>
    </div>
  );
};

export default AIAgentRecommendations;
