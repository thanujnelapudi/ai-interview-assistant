import React, { useState, useMemo } from 'react';
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TableSortLabel, TextField, Button, List, ListItem, ListItemText, Divider
} from '@mui/material';

// The dashboard receives the full list of candidates from App.jsx
const InterviewerDashboard = ({ allCandidates }) => {
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchTerm, setSearchTerm] = useState('');

  const handleSortRequest = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
  };

  const sortedCandidates = useMemo(() => {
    const validCandidates = (allCandidates || [])
      .filter(c => c && c.name && c.email);

    // CRASH-PROOF FIX: Add safety checks to ensure name and email are strings before filtering.
    const filtered = validCandidates.filter(candidate => {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      const nameMatch = typeof candidate.name === 'string' && candidate.name.toLowerCase().includes(lowerCaseSearchTerm);
      const emailMatch = typeof candidate.email === 'string' && candidate.email.toLowerCase().includes(lowerCaseSearchTerm);
      return nameMatch || emailMatch;
    });

    return [...filtered].sort((a, b) => {
      const order = sortOrder === 'asc' ? 1 : -1;
      return order * (new Date(b.completedAt) - new Date(a.completedAt));
    });
  }, [allCandidates, searchTerm, sortOrder]);


  // --- Detail View Logic ---
  if (selectedCandidate) {
    const validAnswers = Array.isArray(selectedCandidate.answers) ? selectedCandidate.answers : [];

    return (
      <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: '1000px' }}>
        <Button onClick={() => setSelectedCandidate(null)} sx={{ mb: 2 }}>
          &larr; Back to Dashboard
        </Button>
        <Typography variant="h4" gutterBottom>Candidate Details</Typography>
        <List>
          <ListItem><ListItemText primary="Name" secondary={selectedCandidate.name} /></ListItem>
          <ListItem><ListItemText primary="Email" secondary={selectedCandidate.email} /></ListItem>
          <ListItem><ListItemText primary="Phone" secondary={selectedCandidate.phone} /></ListItem>
          <ListItem><ListItemText primary="Score" secondary={selectedCandidate.score} /></ListItem>
          <ListItem><ListItemText primary="AI Summary" secondary={selectedCandidate.summary} sx={{ whiteSpace: 'pre-wrap' }} /></ListItem>
        </List>
        <Divider sx={{ my: 2 }} />
        <Typography variant="h5" gutterBottom>Interview Transcript</Typography>
        <List>
          {validAnswers.length > 0 ? validAnswers.map((qa, index) => (
            <ListItem key={index} alignItems="flex-start" sx={{ flexDirection: 'column' }}>
              <ListItemText
                primary={`Q: ${qa.question}`}
                secondary={`A: ${qa.answer || '(No answer provided)'}`}
              />
            </ListItem>
          )) : <Typography>No transcript available.</Typography>}
        </List>
      </Paper>
    );
  }

  // --- Main Dashboard List View ---
  return (
    <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: '1000px' }}>
      <Typography variant="h4" gutterBottom>Interviewer Dashboard</Typography>

      <TextField
        fullWidth
        variant="outlined"
        label="Search by Name or Email"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ mb: 2 }}
      />

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Candidate Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell sortDirection={sortOrder}>
                <TableSortLabel
                  active
                  direction={sortOrder}
                  onClick={handleSortRequest}
                >
                  Date Completed
                </TableSortLabel>
              </TableCell>
              <TableCell align="right">Score</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedCandidates.map((candidate) => (
              <TableRow
                key={candidate.id}
                hover
                onClick={() => setSelectedCandidate(candidate)}
                sx={{ cursor: 'pointer' }}
              >
                <TableCell>{candidate.name}</TableCell>
                <TableCell>{candidate.email}</TableCell>
                <TableCell>{new Date(candidate.completedAt).toLocaleString()}</TableCell>
                <TableCell align="right">{candidate.score}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      {sortedCandidates.length === 0 && (
        <Typography sx={{ textAlign: 'center', mt: 4, color: 'text.secondary' }}>
          {searchTerm ? 'No candidates match your search.' : 'No candidates have completed an interview yet.'}
        </Typography>
      )}
    </Paper>
  );
};

export default InterviewerDashboard;

