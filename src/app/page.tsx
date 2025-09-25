
"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MCQQuestionComponent } from "@/components/MCQQuestion";
import { ResultsSummary } from "@/components/ResultsSummary";
import { MCQQuestion, MCQAnswer } from "@/types/mcq";

export default function Home() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [numQuestions, setNumQuestions] = useState<number>(5);
  const [loading, setLoading] = useState<boolean>(false);
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [error, setError] = useState<string>("");
  const [answers, setAnswers] = useState<MCQAnswer[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [checkingAnswers, setCheckingAnswers] = useState<boolean>(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setQuestions([]);
    setAnswers([]);
    setResults([]);
    if (!pdfFile) {
      setError("Please upload a PDF file.");
      return;
    }
    setLoading(true);
    try {
      // Send PDF to server API for extraction and MCQ generation
      const formData = new FormData();
      formData.append("file", pdfFile);
      formData.append("numQuestions", numQuestions.toString());
      const extractRes = await fetch("/api/extract-text", {
        method: "POST",
        body: formData,
      });
      const extractData = await extractRes.json();
      if (extractData.error) {
        throw new Error(extractData.error);
      }
      setQuestions(extractData.questions);
    } catch (err) {
      setError("Failed to generate questions. Try again.");
      console.error(err);
    }
    setLoading(false);
  }

  // Handle answer selection
  function handleAnswerSelect(questionId: string, optionId: string) {
    setAnswers(prev => {
      const newAnswers = [...prev];
      const existingIndex = newAnswers.findIndex(a => a.questionId === questionId);
      const newAnswer = { questionId, selectedOptionId: optionId };
      
      if (existingIndex >= 0) {
        newAnswers[existingIndex] = newAnswer;
      } else {
        newAnswers.push(newAnswer);
      }
      
      return newAnswers;
    });
  }

  // Check answers using our MCQ validation endpoint
  async function handleCheckAnswers(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCheckingAnswers(true);
    try {
      const answersToCheck = questions.map(question => ({
        question,
        userAnswer: answers.find(a => a.questionId === question.id) || {
          questionId: question.id,
          selectedOptionId: ""
        }
      }));

      const res = await fetch("/api/check-answers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ answers: answersToCheck }),
      });

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setResults(data.results);
    } catch (err) {
      setError("Failed to check answers. Please try again.");
      console.error(err);
    } finally {
      setCheckingAnswers(false);
    }
  }

  return (
    <main className="max-w-lg mx-auto mt-10 p-6 bg-card rounded-xl shadow-lg">
      <h1 className="text-2xl font-bold mb-6">PDF Question Generator</h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <Label htmlFor="pdf">Upload PDF</Label>
          <Input type="file" id="pdf" accept="application/pdf" onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPdfFile(e.target.files?.[0] || null)} />
        </div>
        <div>
          <Label htmlFor="numQuestions">Number of Questions</Label>
          <Input type="number" id="numQuestions" min={1} max={50} value={numQuestions} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNumQuestions(Number(e.target.value))} />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? "Generating..." : "Generate Questions"}
        </Button>
      </form>
      {error && <div className="mt-4 text-red-500">{error}</div>}
      {questions.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Generated Questions</h2>
          {results.length > 0 && (
            <ResultsSummary
              totalQuestions={questions.length}
              correctAnswers={results.filter(r => r.isCorrect).length}
              showRetry={true}
              onRetry={() => {
                setAnswers([]);
                setResults([]);
              }}
            />
          )}
          <form onSubmit={handleCheckAnswers} className="space-y-6">
            {questions.map((question, index) => {
              const result = results.find(r => r.questionId === question.id);
              const userAnswer = answers.find(a => a.questionId === question.id);
              
              return (
                <MCQQuestionComponent
                  key={question.id}
                  question={question}
                  onAnswerSelect={handleAnswerSelect}
                  selectedOptionId={userAnswer?.selectedOptionId}
                  showFeedback={!!result}
                  isCorrect={result?.isCorrect}
                  explanation={result?.explanation}
                />
              );
            })}
            <Button 
              type="submit" 
              disabled={checkingAnswers || answers.length === 0}
              className="w-full"
            >
              {checkingAnswers ? "Checking Answers..." : "Submit Answers"}
            </Button>
          </form>
        </div>
      )}
    </main>
  );
}
