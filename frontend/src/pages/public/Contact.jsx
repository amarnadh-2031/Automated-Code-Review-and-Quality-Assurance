import React, { useState } from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, TextField, Button, Alert } from '@mui/material';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { Mail, MessageSquare, Send } from 'lucide-react';

const Contact = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <Box minHeight="100vh" display="flex" flexDirection="column">
      <Navbar />
      <Container maxWidth="md" sx={{ py: 8, flexGrow: 1 }}>
        <Box textAlign="center" mb={6}>
          <Typography variant="h2" fontWeight={800} mb={2}>
            Get in <span className="gradient-text">Touch</span>
          </Typography>
          <Typography variant="h6" color="text.secondary" fontWeight={400}>
            Have questions about CodePulse static analysis, custom rules, or enterprise deployments?
          </Typography>
        </Box>

        <Card sx={{ p: 3 }}>
          <CardContent>
            {submitted ? (
              <Alert severity="success" sx={{ borderRadius: 2 }}>
                Thank you! Your message has been received. Our code quality engineering team will respond shortly.
              </Alert>
            ) : (
              <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={3}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField label="Your Name" fullWidth required />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField label="Email Address" type="email" fullWidth required />
                  </Grid>
                </Grid>

                <TextField label="Subject" fullWidth required />
                <TextField label="Message" multiline rows={4} fullWidth required />

                <Button variant="contained" size="large" type="submit" endIcon={<Send size={18} />}>
                  Send Message
                </Button>
              </Box>
            )}
          </CardContent>
        </Card>
      </Container>
      <Footer />
    </Box>
  );
};

export default Contact;
