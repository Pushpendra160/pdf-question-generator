import pdfParse from 'pdf-parse-fork';

export interface PDFParseResult {
  text: string;
  info?: {
    numPages: number;
    title?: string;
    author?: string;
  };
  error?: string;
}

export async function parsePDF(buffer: Buffer): Promise<PDFParseResult> {
  try {
    const data = await pdfParse(buffer);
    
    return {
      text: data.text,
      info: {
        numPages: data.numpages,
        title: data.info?.Title || undefined,
        author: data.info?.Author || undefined,
      },
    };
  } catch (error) {
    console.error('Error parsing PDF:', error);
    return {
      text: '',
      error: error instanceof Error ? error.message : 'Unknown error occurred while parsing PDF',
    };
  }
}