import React from 'react';
import { MCQQuestion } from '@/types/mcq';
import { Button } from './ui/button';
import { Label } from './ui/label';

interface MCQQuestionProps {
  question: MCQQuestion;
  onAnswerSelect: (questionId: string, optionId: string) => void;
  selectedOptionId?: string;
  showFeedback?: boolean;
  isCorrect?: boolean;
  explanation?: string;
}

export function MCQQuestionComponent({
  question,
  onAnswerSelect,
  selectedOptionId,
  showFeedback,
  isCorrect,
  explanation
}: MCQQuestionProps) {
  return (
    <div className="p-4 border rounded-lg mb-4">
      <p className="text-lg font-medium mb-4">{question.question}</p>
      <div className="space-y-3">
        {question.options.map((option) => (
          <div key={option.id} className="flex items-center">
            <input
              type="radio"
              id={option.id}
              name={`question-${question.id}`}
              value={option.id}
              checked={selectedOptionId === option.id}
              onChange={() => onAnswerSelect(question.id, option.id)}
              className="mr-3"
            />
            <Label htmlFor={option.id}>{option.text}</Label>
          </div>
        ))}
      </div>
      
      {showFeedback && (
        <div className={`mt-4 p-3 rounded ${isCorrect ? 'bg-green-100' : 'bg-red-100'}`}>
          <p className="font-medium">{isCorrect ? 'Correct!' : 'Incorrect'}</p>
          {!isCorrect && (
            <p className="mt-2">
              Correct answer: {question.options.find(opt => opt.id === question.correctOptionId)?.text}
            </p>
          )}
          {explanation && <p className="mt-2">{explanation}</p>}
        </div>
      )}
    </div>
  );
}