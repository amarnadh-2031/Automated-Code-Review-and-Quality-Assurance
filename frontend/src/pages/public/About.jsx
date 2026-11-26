import React from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, Avatar } from '@mui/material';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { Code, Shield, Cpu, Activity } from 'lucide-react';

const About = () => {
  return (
    <Box minHeight="100vh" display="flex" flexDirection="column">
      <Navbar />

      <Container maxWidth="lg" sx={{ py: 8, flexGrow: 1 }}>
        <Box textAlign="center" maxWidth={750} mx="auto" mb={6}>
          <Typography variant="h2" fontWeight={800} mb={2}>
            About <span className="gradient-text">CodePulse</span>
          </Typography>
          <Typography variant="h6" color="text.secondary" fontWeight={400}>
            Empowering developers with enterprise static code analysis, AST anti-pattern detection, and AI-powered quality metrics.
          </Typography>
        </Box>

        <Grid container spacing={4} mb={8}>
          <Grid item xs={12} md={6}>
            <Card sx={{ p: 2, height: '100%' }}>
              <CardContent>
                <Box color="primary.main" mb={2}><Code size={32} /></Box>
                <Typography variant="h5" fontWeight={700} mb={1.5}>
                  Our Mission
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  CodePulse was architected to bridge the gap between static analysis tools and intelligent AI assistants. By automatically parsing Abstract Syntax Trees (ASTs) for Java, Spring Boot, React, and JavaScript projects, CodePulse enforces coding standards and eliminates code smells before production.
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card sx={{ p: 2, height: '100%' }}>
              <CardContent>
                <Box color="secondary.main" mb={2}><Cpu size={32} /></Box>
                <Typography variant="h5" fontWeight={700} mb={1.5}>
                  Hybrid AST & Gemini Engine
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Combining deterministic AST parsing with Google Gemini LLMs gives developers deterministic bug detection (God Classes, magic numbers, empty catch blocks) paired with creative, context-aware code refactoring suggestions.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      <Footer />
    </Box>
  );
};

export default About;
