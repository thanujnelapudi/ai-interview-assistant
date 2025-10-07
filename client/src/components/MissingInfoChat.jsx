import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, TextField, Button, List, ListItem, ListItemText } from '@mui/material';

// FIX: The component now correctly expects the 'onComplete' prop.
const MissingInfoChat = ({ initialInfo, onComplete }) => {
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [updatedInfo, setUpdatedInfo] = useState(initialInfo);

  useEffect(() => {
    findNextQuestion(initialInfo);
  }, []);

  const findNextQuestion = (info) => {
    if (info.name === 'Not Found') {
      setCurrentQuestion('name');
    } else if (info.email === 'Not Found') {
      setCurrentQuestion('email');
    } else if (info.phone === 'Not Found') {
      setCurrentQuestion('phone');
    } else {
      setCurrentQuestion('done');
      // FIX: Call the correctly named prop 'onComplete'.
      onComplete(info);
    }
  };

  useEffect(() => {
    if (currentQuestion && currentQuestion !== 'done') {
      const questionText = {
        name: 'I couldn\'t find a name on your resume. What is your full name?',
        email: 'Thanks! What is your email address?',
        phone: 'Great. Finally, what is your phone number?',
      };
      setMessages(prev => [...prev, { from: 'bot', text: questionText[currentQuestion] }]);
    }
  }, [currentQuestion]);

  const handleUserInput = (e) => {
    setUserInput(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    const newMessages = [...messages, { from: 'user', text: userInput }];
    setMessages(newMessages);

    const newInfo = { ...updatedInfo, [currentQuestion]: userInput };
    setUpdatedInfo(newInfo);
    setUserInput('');
    findNextQuestion(newInfo);
  };

  return (
    <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: '500px' }}>
      <Typography variant="h5" gutterBottom>Complete Your Profile</Typography>
      <Box sx={{ height: '300px', overflowY: 'auto', border: '1px solid #ccc', borderRadius: 1, p: 2, mb: 2 }}>
        <List>
          {messages.map((msg, index) => (
            <ListItem key={index} sx={{ justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start' }}>
              <Paper
                elevation={1}
                sx={{
                  p: 1.5,
                  bgcolor: msg.from === 'user' ? 'primary.main' : 'grey.200',
                  color: msg.from === 'user' ? 'primary.contrastText' : 'inherit',
                  maxWidth: '80%',
                }}
              >
                <ListItemText primary={msg.text} />
              </Paper>
            </ListItem>
          ))}
        </List>
      </Box>
      <form onSubmit={handleSubmit}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Type your answer..."
          value={userInput}
          onChange={handleUserInput}
        />
        <Button type="submit" variant="contained" fullWidth sx={{ mt: 1 }}>
          Send
        </Button>
      </form>
    </Paper>
  );
};

export default MissingInfoChat;

