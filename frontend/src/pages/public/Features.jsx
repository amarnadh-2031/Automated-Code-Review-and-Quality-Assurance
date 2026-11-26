import React from 'react';
import { Box, Container, Typography, Grid, Card, CardContent } from '@mui/material';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { ShieldCheck, Cpu, Sparkles, FileText, Layers, RefreshCw } from 'lucide-react';

const Features = () => {
  const featuresList = [
    { icon: <Cpu size={32} color="#6366f1" />, title: 'AST Static Code Parser', desc: 'Analyzes Abstract Syntax Trees for Java, Spring Boot, React JSX, and JavaScript files.' },
    { icon: <ShieldCheck size={32} color="#10b981" />, title: 'Anti-Pattern Inspection', desc: 'Detects God Classes, Long Methods, Deep Nesting, Unused Imports, Magic Numbers & Security Leaks.' },
    { icon: <Sparkles size={32} color="#a855f7" />, title: 'AI Refactoring Engine', desc: 'Generates step-by-step clean code optimization guidance powered by Google Gemini API.' },
    { icon: <FileText size={32} color="#ec4899" />, title: 'Downloadable PDF Reports', desc: 'Exports full quality breakdown reports with scores, anti-patterns, and severity tables.' },
    { icon: <Layers size={32} color="#f59e0b" />, title: '6 Quality Metric Meters', desc: 'Calculates Overall Quality, Security, Maintainability, Readability, Performance & Complexity.' },
    { icon: <RefreshCw size={32} color="#06b6d4" />, title: 'Admin & Role Security', desc: 'Role-Based Access Control (RBAC) with JWT authentication and BCrypt encryption.' },
  ];

  return (
    <Box minHeight="100vh" display="flex" flexDirection="column">
      <Navbar />
      <Container maxWidth="lg" sx={{ py: 8, flexGrow: 1 }}>
        <Box textAlign="center" maxWidth={750} mx="auto" mb={6}>
          <Typography variant="h2" fontWeight={800} mb={2}>
            Platform <span className="gradient-text">Capabilities</span>
          </Typography>
          <Typography variant="h6" color="text.secondary" fontWeight={400}>
            Everything you need for industrial-grade code quality reviews and anti-pattern defense.
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {featuresList.map((f, i) => (
            <Grid item xs={12} md={4} key={i}>
              <Card sx={{ p: 2, height: '100%' }}>
                <CardContent>
                  <Box mb={2}>{f.icon}</Box>
                  <Typography variant="h6" fontWeight={700} mb={1}>
                    {f.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {f.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
      <Footer />
    </Box>
  );
};

export default Features;
