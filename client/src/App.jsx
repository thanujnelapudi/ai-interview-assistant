import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, TextField, Button, Alert, Avatar, Modal } from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import IntervieweeView from './components/IntervieweeView';
import InterviewerDashboard from './components/InterviewerDashboard';

// This is our hardcoded "secret" password for the dashboard
const ADMIN_PASSWORD = "admin";

// Create a default theme for the application
const theme = createTheme();

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordAttempt, setPasswordAttempt] = useState('');
  const [error, setError] = useState('');
  const [allCandidates, setAllCandidates] = useState([]);
  const [loginModalOpen, setLoginModalOpen] = useState(false); // State for the login modal

  // Load candidates from storage when the app starts
  useEffect(() => {
    try {
      const storedCandidates = localStorage.getItem('interviewer_candidates');
      if (storedCandidates) {
        setAllCandidates(JSON.parse(storedCandidates));
      }
    } catch (err) {
      console.error("Failed to load candidates from localStorage", err);
    }
  }, []);

  // Save candidates to storage whenever the list changes
  useEffect(() => {
    localStorage.setItem('interviewer_candidates', JSON.stringify(allCandidates));
  }, [allCandidates]);

  const handleInterviewComplete = (newCandidate) => {
    setAllCandidates(prev => [...prev, newCandidate]);
  };
  
  const handlePasswordSubmit = (e) => {
      e.preventDefault();
      if (passwordAttempt === ADMIN_PASSWORD) {
          setIsAuthenticated(true);
          setLoginModalOpen(false); // Close the modal on success
          setError('');
      } else {
          setError('Incorrect password. Please try again.');
          setPasswordAttempt('');
      }
  };

  // --- Main Application Layout ---
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f0f2f5', p: { xs: 1, sm: 2 } }}>
        <Paper elevation={4} sx={{ width: '100%', maxWidth: '1200px', mb: 2, borderRadius: 2 }}>
            <Box sx={{ p: 2, background: 'linear-gradient(45deg, #1976d2 30%, #2196f3 90%)', color: 'white', borderTopLeftRadius: 'inherit', borderTopRightRadius: 'inherit' }}>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>AI-Powered Interview Assistant</Typography>
            </Box>
        </Paper>
        <Box sx={{ width: '100%', maxWidth: '1200px', display: 'flex', justifyContent: 'center' }}>
            {isAuthenticated
              ? <InterviewerDashboard allCandidates={allCandidates} />
              : <IntervieweeView onInterviewComplete={handleInterviewComplete} />
            }
        </Box>
        <Box component="footer" sx={{ mt: 'auto', py: 2, color: 'text.secondary', textAlign: 'center' }}>
            <Button size="small" onClick={() => setLoginModalOpen(true)}>Interviewer Login</Button>
            <Typography variant="body2" sx={{ mt: 1 }}>© {new Date().getFullYear()} AI Interview Assistant. All Rights Reserved.</Typography>
        </Box>
      </Box>

      {/* --- Login Modal --- */}
      <Modal open={loginModalOpen} onClose={() => setLoginModalOpen(false)}>
          <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
            <Paper component="form" onSubmit={handlePasswordSubmit} elevation={6} sx={{ p: 4, width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
                    <LockOutlinedIcon />
                </Avatar>
                <Typography component="h1" variant="h5">
                    Interviewer Sign In
                </Typography>
                <TextField
                    fullWidth
                    margin="normal"
                    type="password"
                    label="Password"
                    variant="outlined"
                    value={passwordAttempt}
                    onChange={(e) => setPasswordAttempt(e.target.value)}
                    autoFocus
                />
                <Button type="submit" variant="contained" fullWidth sx={{ mt: 3, mb: 2 }}>
                    Access Dashboard
                </Button>
                {error && <Alert severity="error" sx={{ width: '100%' }}>{error}</Alert>}
            </Paper>
          </Box>
      </Modal>
    </ThemeProvider>
  );
}

export default App;

