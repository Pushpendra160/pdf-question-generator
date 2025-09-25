import React from 'react';

interface ResultsSummaryProps {
  totalQuestions: number;
  correctAnswers: number;
  showRetry?: boolean;
  onRetry?: () => void;
}

export function ResultsSummary({
  totalQuestions,
  correctAnswers,
  showRetry = false,
  onRetry
}: ResultsSummaryProps) {
  const percentage = Math.round((correctAnswers / totalQuestions) * 100);
  const getGrade = (percentage: number) => {
    if (percentage >= 90) return 'Excellent!';
    if (percentage >= 80) return 'Very Good!';
    if (percentage >= 70) return 'Good';
    if (percentage >= 60) return 'Fair';
    return 'Keep Practicing';
  };

  const getColorClass = (percentage: number) => {
    if (percentage >= 90) return 'bg-green-100 border-green-500 text-green-700';
    if (percentage >= 70) return 'bg-blue-100 border-blue-500 text-blue-700';
    if (percentage >= 60) return 'bg-yellow-100 border-yellow-500 text-yellow-700';
    return 'bg-red-100 border-red-500 text-red-700';
  };

  return (
    <div className={`p-6 rounded-lg border-2 ${getColorClass(percentage)} mb-6`}>
      <h3 className="text-xl font-bold mb-2">Final Results</h3>
      <div className="space-y-2">
        <p className="text-lg">
          Score: <span className="font-bold">{percentage}%</span>
        </p>
        <p className="text-lg">
          Correct Answers: <span className="font-bold">{correctAnswers}</span> out of{' '}
          <span className="font-bold">{totalQuestions}</span>
        </p>
        <p className="text-lg font-medium mt-2">{getGrade(percentage)}</p>
      </div>
      {showRetry && onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Try Again
        </button>
      )}
    </div>
  );
}