import { MCQQuestion } from '@/types/mcq';
import crypto from 'crypto';

export async function generateMCQFromText(text: string, numQuestions: number = 5): Promise<MCQQuestion[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Gemini API key is not configured');
  }

  const prompt = `Given this text from a PDF:
"${text}"

Please generate ${numQuestions} multiple choice questions based on the text. For each question:
1. Create a clear, specific question
2. Generate 4 options (1 correct, 3 plausible but incorrect)
3. Provide a brief explanation for why the correct answer is right

Respond in the following JSON format only:
{
  "questions": [
    {
      "question": "The question text",
      "options": [
        {"text": "First option"},
        {"text": "Second option"},
        {"text": "Third option"},
        {"text": "Fourth option"}
      ],
      "correctOptionIndex": 0,
      "explanation": "Why this answer is correct"
    }
  ]
}`;

  try {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const result = await response.json();
    if (!result.candidates?.[0]?.content?.parts?.[0]?.text) {
      throw new Error('Invalid response from Gemini API');
    }

    let responseText = result.candidates[0].content.parts[0].text;
    // Remove any markdown code block indicators if present
    responseText = responseText.replace(/```json\n/g, '').replace(/```\n/g, '').replace(/```/g, '');
    
    const generatedContent = JSON.parse(responseText);
    
    if (!Array.isArray(generatedContent.questions)) {
      throw new Error('Invalid response format from Gemini API');
    }

    return generatedContent.questions.map((q: any) => {
      const id = crypto.randomUUID();
      const options = q.options.map((opt: any, index: number) => ({
        id: crypto.randomUUID(),
        text: opt.text
      }));

      return {
        id,
        question: q.question,
        options,
        correctOptionId: options[q.correctOptionIndex].id,
        explanation: q.explanation
      };
    });
  } catch (error) {
    console.error('Error generating MCQs:', error);
    throw new Error('Failed to generate multiple choice questions');
  }
}