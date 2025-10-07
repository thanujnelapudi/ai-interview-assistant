import React from 'react';
import { Box, Typography, Button, Paper, List, ListItem, ListItemText } from '@mui/material';

const DetailsView = ({ candidateInfo, onStart }) => {
  if (!candidateInfo) {
    return null; // Don't render if there's no info
  }

  return (
    <Paper elevation={3} sx={{ p: 4, width: '100%', maxWidth: '500px' }}>
      <Typography variant="h5" gutterBottom>Your Details</Typography>
      <List>
        <ListItem>
          <ListItemText primary="Name" secondary={candidateInfo.name} />
        </ListItem>
        <ListItem>
          <ListItemText primary="Email" secondary={candidateInfo.email} />
        </ListItem>
        <ListItem>
          <ListItemText primary="Phone" secondary={candidateInfo.phone} />
        </ListItem>
      </List>
      <Button variant="contained" color="success" onClick={onStart} fullWidth sx={{ mt: 2 }}>
        Start Interview
      </Button>
    </Paper>
  );
};

export default DetailsView;
