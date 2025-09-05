import React from 'react';

interface ValidationErrorProps {
  message?: string;
}

const ValidationError: React.FC<ValidationErrorProps> = ({ message }) => {
  if (!message) return null;
  return <p className="text-sm text-red-500">{message}</p>;
};

export default ValidationError;