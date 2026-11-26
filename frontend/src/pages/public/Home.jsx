import React from 'react';
import { Box, Container, Typography, Button, Grid, Card, CardContent, Chip, Stack } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, ShieldCheck, Zap, Cpu, Sparkles, ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';

const Home = () => {
  const navigate = useNavigate();

  return (
    <Box minHeight="100vh" display="flex" flexDirection="column">
      <Navbar />

      {/* Hero Section */}
      <Box position="relative" pt={10} pb={12} overflow="hidden">
        <div className="glow-bg" style={{ top: '-10%', left: '20%', width: '450px', height: '450px', background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }}></div>
        <div className="glow-bg" style={{ top: '30%', right: '10%', width: '500px', height: '500px', background: 'radial-gradient(circle, #a855f7 0%, transparent 70%)' }}></div>

        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Box textAlign="center" maxWidth={850} mx="auto" mb={6}>
            <Chip
              icon={<Sparkles size={16} color="#6366f1" />}
              label="Next-Gen AI & AST Static Code Analysis"
              sx={{
                bgcolor: 'rgba(99, 102, 241, 0.12)',
                color: 'primary.main',
                fontWeight: 700,
                border: '1px solid rgba(99, 102, 241, 0.3)',
                mb: 3,
                px: 1,
              }}
            />
            <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', md: '4.2rem' }, lineHeight: 1.1, mb: 3 }}>
              Automated Code Review & <span className="gradient-text">Quality Assurance</span>
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 400, fontSize: { xs: '1rem', md: '1.25rem' }, mb: 4 }}>
              CodePulse automatically scans your Java, Spring Boot, React, and JavaScript projects to detect security vulnerabilities, maintainability issues, and anti-patterns with AI refactoring advice.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/register')}
                endIcon={<ArrowRight size={20} />}
                sx={{ py: 1.8, px: 4, fontSize: '1rem' }}
              >
                Start Free Code Review
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate('/features')}
                sx={{ py: 1.8, px: 4, fontSize: '1rem', borderColor: 'rgba(148, 163, 184, 0.3)', color: 'text.primary' }}
              >
                Explore Features
              </Button>
            </Stack>
          </Box>

          {/* Interactive Feature Demo Box */}
          <Box
            p={3}
            borderRadius={4}
            className="glass-panel"
            sx={{
              maxWidth: 1000,
              mx: 'auto',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.2)',
            }}
          >
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} md={7}>
                <Box bgcolor="#0f172a" p={3} borderRadius={3} color="#f8fafc" className="code-block">
                  <Typography variant="caption" color="#94a3b8" display="block" mb={1}>
                    // Sample Output: CodePulse AST Scan Result
                  </Typography>
                  <Typography color="#38bdf8" fontWeight={600}>
                    [CRITICAL] God Class Anti-Pattern Detected
                  </Typography>
                  <Typography color="#94a3b8" fontSize="0.8rem" mb={1}>
                    File: OrderService.java (Line 1 - 520 lines total)
                  </Typography>
                  <Typography color="#e2e8f0" fontSize="0.85rem">
                    Issue: Class exceeds recommended size limit. Decompose logic into independent services.
                  </Typography>
                  <Box mt={2} p={1.5} bgcolor="rgba(99, 102, 241, 0.15)" borderRadius={2} border="1px solid rgba(99, 102, 241, 0.3)">
                    <Typography color="#a855f7" fontSize="0.8rem" fontWeight={700}>
                      ✨ Gemini AI Recommendation:
                    </Typography>
                    <Typography color="#cbd5e1" fontSize="0.8rem">
                      Apply Single Responsibility Principle. Extract `PaymentProcessing` & `InventoryNotification` into dedicated Spring components.
                    </Typography>
                  </Box>
                </Box>
              </Grid>

              <Grid item xs={12} md={5}>
                <Stack spacing={2.5}>
                  <Box display="flex" gap={2}>
                    <Box sx={{ bgcolor: 'rgba(16, 185, 129, 0.15)', p: 1.5, borderRadius: 2.5, color: '#10b981' }}>
                      <ShieldCheck size={26} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700}>
                        98% Security Rating
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Identifies hardcoded passwords, SQL injections & unhandled errors.
                      </Typography>
                    </Box>
                  </Box>

                  <Box display="flex" gap={2}>
                    <Box sx={{ bgcolor: 'rgba(99, 102, 241, 0.15)', p: 1.5, borderRadius: 2.5, color: '#6366f1' }}>
                      <Cpu size={26} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700}>
                        AST Parsing Engine
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Deep Abstract Syntax Tree traversal detects hidden anti-patterns.
                      </Typography>
                    </Box>
                  </Box>

                  <Box display="flex" gap={2}>
                    <Box sx={{ bgcolor: 'rgba(168, 85, 247, 0.15)', p: 1.5, borderRadius: 2.5, color: '#a855f7' }}>
                      <FileText size={26} />
                    </Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={700}>
                        Downloadable PDF Reports
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Generate executive summary PDF reports for team reviews.
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Grid>
            </Grid>
          </Box>
        </Container>
      </Box>

      {/* Feature Cards Grid */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" textAlign="center" mb={1} fontWeight={800}>
          Built for High-Velocity Engineering Teams
        </Typography>
        <Typography variant="body1" textAlign="center" color="text.secondary" mb={6}>
          Comprehensive code health monitoring from project upload to continuous automated reviews.
        </Typography>

        <Grid container spacing={4}>
          {[
            {
              icon: <Zap color="#6366f1" size={28} />,
              title: 'Instant Static Analysis',
              desc: 'Upload ZIP packages or code repositories to get immediate quality metrics, lines of code, and issue reports.',
            },
            {
              icon: <ShieldCheck color="#10b981" size={28} />,
              title: 'Anti-Pattern Scanner',
              desc: 'Detects God Classes, Long Methods, Magic Numbers, Deep Nesting, and empty catch blocks with line precision.',
            },
            {
              icon: <Sparkles color="#a855f7" size={28} />,
              title: 'AI Code Refactoring',
              desc: 'Gemini AI integration generates context-aware refactoring advice, performance optimizations, and clean code tips.',
            },
          ].map((item, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card sx={{ height: '100%', p: 2 }}>
                <CardContent>
                  <Box mb={2}>{item.icon}</Box>
                  <Typography variant="h6" fontWeight={700} mb={1}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.desc}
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

export default Home;
