import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, CircularProgress, Alert, Paper, Modal } from '@mui/material';
import mammoth from 'mammoth';
import usePersistentState from '../hooks/usePersistentState';
import MissingInfoChat from './MissingInfoChat';
import InterviewScreen from './InterviewScreen';
import DetailsView from './DetailsView';

const IntervieweeView = ({ onInterviewComplete }) => {
  const [view, setView] = usePersistentState('interviewee_view', 'upload');
  const [candidateInfo, setCandidateInfo] = usePersistentState('interviewee_candidateInfo', null);
  // NEW: State to store the final interview result to show on the Thank You page.
  const [finalResult, setFinalResult] = usePersistentState('interviewee_finalResult', null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showWelcomeBackModal, setShowWelcomeBackModal] = useState(false);

  useEffect(() => {
    const currentQuestionIndex = JSON.parse(localStorage.getItem('interviewee_currentQuestionIndex'));
    if (currentQuestionIndex > 0) {
      setShowWelcomeBackModal(true);
    }
  }, []);

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    setLoading(true);
    setError('');

    try {
      let text = '';
      if (selectedFile.type === 'application/pdf') {
        const pdfjsLib = window.pdfjsLib;
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
        const doc = await pdfjsLib.getDocument(URL.createObjectURL(selectedFile)).promise;
        let fullText = '';
        for (let i = 1; i <= doc.numPages; i++) {
          const page = await doc.getPage(i);
          const content = await page.getTextContent();
          fullText += content.items.map(item => item.str).join(' ') + '\n';
        }
        text = fullText;
      } else if (selectedFile.name.endsWith('.docx')) {
        const result = await mammoth.extractRawText({ arrayBuffer: await selectedFile.arrayBuffer() });
        text = result.value;
      } else {
        throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
      }
      parseText(text);
    } catch (err) {
      console.error("Error parsing file:", err);
      setError(err.message || 'Failed to parse the resume.');
    } finally {
      setLoading(false);
    }
  };

  const parseText = (text) => {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const phoneRegex = /(\+\d{1,3}\s?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g;

    const emailMatch = text.match(emailRegex);
    const phoneMatch = text.match(phoneRegex);
    
    let name = 'Not Found';
    const lines = text.split('\n').filter(line => line.trim() !== '');
    if (lines.length > 0) {
        let potentialNameLine = lines[0]
            .replace(phoneRegex, '')
            .replace(/[0-9]/g, '')
            .replace(/\|/g, '')
            .replace(/Page/i, '')
            .replace(/Address/i, '')
            .replace(/Avenue/i, '')
            .replace(/Street/i, '')
            .trim();
        const nameParts = potentialNameLine.split(' ').filter(part => part.trim() !== '');
        if (nameParts.length >= 2) {
             name = `${nameParts[0]} ${nameParts[1]}`;
        } else if (nameParts.length === 1) {
            name = nameParts[0];
        }
    }
    
    const info = {
      id: Date.now().toString(),
      name: name,
      email: emailMatch ? emailMatch[0] : 'Not Found',
      phone: phoneMatch ? (Array.isArray(phoneMatch) ? phoneMatch[0] : phoneMatch) : 'Not Found',
    };

    setCandidateInfo(info);
    if (Object.values(info).some(val => val === 'Not Found')) {
      setView('chat');
    } else {
      setView('details');
    }
  };

  const handleInfoComplete = (finalInfo) => {
    setCandidateInfo(finalInfo);
    setView('details');
  };

  const handleStartInterview = () => {
    localStorage.setItem('interviewee_currentQuestionIndex', JSON.stringify(0));
    localStorage.setItem('interviewee_answers', JSON.stringify([]));
    setView('interview');
  };

  const handleInterviewComplete = (finalRecord) => {
      onInterviewComplete(finalRecord);
      // NEW: Save the final result to state so we can display the score.
      setFinalResult(finalRecord);
      setView('thankyou');
  };
  
  const handleRestart = () => {
    setView('upload');
    setCandidateInfo(null);
    setShowWelcomeBackModal(false);
    // NEW: Also clear the final result on restart.
    setFinalResult(null);
    Object.keys(localStorage).forEach(key => {
        if (key.startsWith('interviewee_')) {
            localStorage.removeItem(key);
        }
    });
  };
  
  const renderView = () => {
    switch (view) {
      case 'upload':
        return (
          <Paper elevation={3} sx={{ p: 4, textAlign: 'center', width: '100%', maxWidth: '500px' }}>
            <Typography variant="h5" gutterBottom>Upload Your Resume</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>Please upload your resume in PDF or DOCX format to begin.</Typography>
            <Button variant="contained" component="label">
              Select PDF or DOCX
              <input type="file" hidden onChange={handleFileChange} accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" />
            </Button>
            {loading && <CircularProgress sx={{ display: 'block', margin: '20px auto' }} />}
            {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          </Paper>
        );
      case 'chat':
        return <MissingInfoChat initialInfo={candidateInfo} onComplete={handleInfoComplete} />;
      case 'details':
        return <DetailsView candidateInfo={candidateInfo} onStart={handleStartInterview} />;
      case 'interview':
        return <InterviewScreen candidateInfo={candidateInfo} onComplete={handleInterviewComplete} />;
      case 'thankyou':
        return (
           <Paper elevation={3} sx={{ p: 4, textAlign: 'center', width: '100%', maxWidth: '500px' }}>
            <Typography variant="h4" color="primary">Thank You!</Typography>
            
            {/* NEW: Display the final score to the candidate */}
            {finalResult && (
                <Box sx={{ my: 3, p: 2, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="h6">Your Final Score:</Typography>
                    <Typography variant="h2" color="secondary" sx={{ fontWeight: 'bold' }}>
                        {finalResult.score}
                    </Typography>
                </Box>
            )}

            <Typography sx={{my: 2}}>Your interview has been submitted successfully.</Typography>
            <Button variant="contained" onClick={handleRestart}>Start New Application</Button>
          </Paper>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Modal open={showWelcomeBackModal}>
        <Box sx={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: 400, bgcolor: 'background.paper', border: '2px solid #000', boxShadow: 24, p: 4,
        }}>
          <Typography variant="h6" component="h2" color="text.primary">
            Welcome Back!
          </Typography>
          <Typography sx={{ mt: 2 }} color="text.secondary">
            You have an interview in progress. Would you like to resume or restart?
          </Typography>
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="outlined" onClick={handleRestart}>Restart</Button>
            <Button variant="contained" onClick={() => setShowWelcomeBackModal(false)}>Resume</Button>
          </Box>
        </Box>
      </Modal>
      {renderView()}
    </>
  );
};

export default IntervieweeView;

