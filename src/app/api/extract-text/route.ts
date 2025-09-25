import { NextRequest, NextResponse } from 'next/server';
import { parsePDF } from '@/lib/pdfParser';
import { validateFile, ValidationError, formatErrorMessage } from '@/lib/validation';
import { generateMCQFromText } from '@/lib/mcqGenerator';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || !(file instanceof Blob)) {
      return NextResponse.json(
        { error: 'No PDF file provided' },
        { status: 400 }
      );
    }

    try {
      validateFile(file);
    } catch (validationError) {
      if (validationError instanceof ValidationError) {
        return NextResponse.json(
          { error: validationError.message },
          { status: 400 }
        );
      }
      throw validationError; // Re-throw unexpected errors
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(new Uint8Array(arrayBuffer));
    
    // Parse PDF
    const result = await parsePDF(buffer);

    if (result.error) {
      return NextResponse.json(
        { error: formatErrorMessage(new Error(result.error)) },
        { status: 500 }
      );
    }

    // Generate MCQs from the extracted text
    const numQuestions = Number(formData.get('numQuestions')) || 5;
    const questions = await generateMCQFromText(result.text, numQuestions);

    return NextResponse.json({
      text: result.text,
      info: result.info,
      questions
    });
    
  } catch (error) {
    console.error('Error in PDF extraction route:', error);
    return NextResponse.json(
      { error: formatErrorMessage(error) },
      { status: 500 }
    );
  }
}

// Increase payload size limit for PDF files
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

