import { NextRequest, NextResponse } from 'next/server';
import { MCQAnswer, MCQQuestion } from '@/types/mcq';

interface MCQAnswerCheck {
  question: MCQQuestion;
  userAnswer: MCQAnswer;
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const { answers }: { answers: MCQAnswerCheck[] } = data;

    if (!Array.isArray(answers)) {
      return NextResponse.json(
        { error: 'Invalid request format' },
        { status: 400 }
      );
    }

    const results = answers.map((answer) => {
      const isCorrect = answer.userAnswer.selectedOptionId === answer.question.correctOptionId;
      const correctOption = answer.question.options.find(opt => opt.id === answer.question.correctOptionId);
      const selectedOption = answer.question.options.find(opt => opt.id === answer.userAnswer.selectedOptionId);

      return {
        questionId: answer.question.id,
        isCorrect,
        score: isCorrect ? 1 : 0,
        feedback: isCorrect ? 'Correct!' : 'Incorrect.',
        correctAnswer: correctOption?.text || 'Unknown',
        explanation: answer.question.explanation || '',
        selectedAnswer: selectedOption?.text || 'No answer selected'
      };
    });

    return NextResponse.json({ results });
  } catch (error) {
    console.error('Error checking answers:', error);
    return NextResponse.json(
      { error: 'Failed to check answers' },
      { status: 500 }
    );
  }
}