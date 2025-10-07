import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, TextField, Button, Alert, Avatar } from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import IntervieweeView from './components/IntervieweeView';
import InterviewerDashboard from './components/InterviewerDashboard';

const ADMIN_PASSWORD = "admin";
const theme = createTheme();

// A new, separate component for the main application layout
const MainLayout = ({ children }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '100vh', backgroundColor: '#f0f2f5', p: { xs: 1, sm: 2 } }}>
    <Paper elevation={4} sx={{ width: '100%', maxWidth: '1200px', mb: 2, borderRadius: 2 }}>
      <Box sx={{ p: 2, background: 'linear-gradient(45deg, #1976d2 30%, #2196f3 90%)', color: 'white', borderTopLeftRadius: 'inherit', borderTopRightRadius: 'inherit' }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>AI-Powered Interview Assistant</Typography>
      </Box>
    </Paper>
    <Box sx={{ width: '100%', maxWidth: '1200px', display: 'flex', justifyContent: 'center' }}>
      {children}
    </Box>
    <Box component="footer" sx={{ mt: 'auto', py: 2, color: 'text.secondary', textAlign: 'center' }}>
      <Typography variant="body2">© {new Date().getFullYear()} AI Interview Assistant. All Rights Reserved.</Typography>
    </Box>
  </Box>
);

function App() {
  const [allCandidates, setAllCandidates] = useState([]);
  const [passwordAttempt, setPasswordAttempt] = useState('');
  const [error, setError] = useState('');
  
  // ROBUST ROUTING: State to determine which view to show.
  const [currentView, setCurrentView] = useState('loading'); // Start in a loading state

  // Load candidates from storage
  useEffect(() => {
    try {
      const storedCandidates = localStorage.getItem('interviewer_candidates');
      setAllCandidates(storedCandidates ? JSON.parse(storedCandidates) : []);
    } catch (err) { console.error("Failed to load candidates", err); }
  }, []);

  // Save candidates to storage whenever the list changes
  useEffect(() => {
    localStorage.setItem('interviewer_candidates', JSON.stringify(allCandidates));
  }, [allCandidates]);

  // This effect runs ONCE to decide the initial view. This is safer for production.
  useEffect(() => {
    if (window.location.pathname.startsWith('/dashboard')) {
      setCurrentView('login');
    } else {
      setCurrentView('interviewee');
    }
  }, []);

  const handleInterviewComplete = (newCandidate) => {
    setAllCandidates(prev => [...prev, newCandidate]);
  };
  
  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordAttempt === ADMIN_PASSWORD) {
      setCurrentView('dashboard');
      setError('');
    } else {
      setError('Incorrect password. Please try again.');
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'login':
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
              <Paper component="form" onSubmit={handlePasswordSubmit} elevation={6} sx={{ p: 4, width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}><LockOutlinedIcon /></Avatar>
                  <Typography component="h1" variant="h5">Interviewer Sign In</Typography>
                  <TextField fullWidth margin="normal" type="password" label="Password" variant="outlined" value={passwordAttempt} onChange={(e) => setPasswordAttempt(e.target.value)} autoFocus />
                  <Button type="submit" variant="contained" fullWidth sx={{ mt: 3, mb: 2 }}>Access Dashboard</Button>
                  {error && <Alert severity="error" sx={{ width: '100%' }}>{error}</Alert>}
              </Paper>
            </Box>
        );
      case 'dashboard':
        return <MainLayout><InterviewerDashboard allCandidates={allCandidates} /></MainLayout>;
      case 'interviewee':
        return <MainLayout><IntervieweeView onInterviewComplete={handleInterviewComplete} /></MainLayout>;
      default:
        // Show a loading indicator or a blank screen while the router decides
        return null;
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {renderContent()}
    </ThemeProvider>
  );
}

export default App;