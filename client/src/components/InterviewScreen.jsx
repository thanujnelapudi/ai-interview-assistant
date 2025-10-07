import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, TextField, Button, CircularProgress, LinearProgress } from '@mui/material';
import axios from 'axios';
import usePersistentState from '../hooks/usePersistentState';

// DEPLOYMENT FIX: Use a relative path for the API URL.
const API_URL = '/api';

const InterviewScreen = ({ candidateInfo, onComplete }) => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = usePersistentState('interviewee_currentQuestionIndex', 0);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [answers, setAnswers] = usePersistentState('interviewee_answers', []);
  const [timeLeft, setTimeLeft] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await axios.get(`${API_URL}/questions`);
        setQuestions(response.data);
      } catch (err) {
        console.error("Error fetching questions:", err);
        setError("Could not load interview questions. Please try again later.");
      }
    };
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (questions.length > 0 && currentQuestionIndex < questions.length) {
      const question = questions[currentQuestionIndex];
      // Ensure time is a valid number before setting it
      setTimeLeft(typeof question.time === 'number' ? question.time : 60);
    }
  }, [currentQuestionIndex, questions]);

  useEffect(() => {
    if (timeLeft === 0) {
      handleNextQuestion();
      return;
    }
    if (timeLeft === null) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleNextQuestion = async () => {
    const newAnswers = [...answers, { question: questions[currentQuestionIndex].text, answer: currentAnswer }];
    setAnswers(newAnswers);
    setCurrentAnswer('');

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setIsSubmitting(true);
      setError('');
      try {
        // Log the data being sent
        const payload = { ...candidateInfo, answers: newAnswers };
        console.log("--- Sending to /api/evaluate ---", payload);

        const response = await axios.post(`${API_URL}/evaluate`, payload);
        onComplete(response.data);
      } catch (err) {
        console.error("Error submitting interview:", err);
        setError("There was an error submitting your interview. Please try again.");
        setIsSubmitting(false); // Re-enable the UI
      }
    }
  };

  if (error) {
    return (
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="error">{error}</Typography>
      </Paper>
    );
  }

  if (questions.length === 0) {
    return <CircularProgress />;
  }
  
  if (isSubmitting) {
    return (
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress />
          <Typography sx={{ mt: 2 }}>Evaluating your answers...</Typography>
      </Paper>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <Paper elevation={3} sx={{ p: { xs: 2, sm: 4 }, width: '100%', maxWidth: '800px' }}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h6">Question {currentQuestionIndex + 1} of {questions.length} ({currentQuestion.difficulty})</Typography>
        <LinearProgress variant="determinate" value={progress} sx={{ my: 1 }} />
        <Typography sx={{ textAlign: 'right', fontStyle: 'italic' }}>
          Time left: {timeLeft !== null ? timeLeft : '...'}s
        </Typography>
      </Box>
      <Typography variant="h5" sx={{ mb: 2 }}>{currentQuestion.text}</Typography>
      <TextField
        fullWidth
        multiline
        rows={6}
        variant="outlined"
        placeholder="Type your answer here..."
        value={currentAnswer}
        onChange={(e) => setCurrentAnswer(e.target.value)}
      />
      <Button variant="contained" onClick={handleNextQuestion} fullWidth sx={{ mt: 2 }}>
        {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'Finish & Submit for Evaluation'}
      </Button>
    </Paper>
  );
};

export default InterviewScreen;