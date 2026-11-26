import React from 'react';
import { Box, Container, Typography, Grid, Card, CardContent, Button, Stack, Chip } from '@mui/material';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Pricing = () => {
  const navigate = useNavigate();

  const plans = [
    { name: 'Developer', price: '$0', period: 'Forever Free', desc: 'Ideal for individual developers & open-source projects.', features: ['Up to 10 project scans / mo', 'AST Anti-Pattern Scanner', 'Basic Quality Metrics', 'PDF Export Reports'] },
    { name: 'Pro SaaS', price: '$29', period: 'per developer / mo', popular: true, desc: 'For professional software teams & microservices.', features: ['Unlimited Project Scans', 'Google Gemini AI Refactoring', 'Full Anti-Pattern & Smell Engine', 'Executive PDF Reports', 'Security Vulnerability Checks'] },
    { name: 'Enterprise', price: '$99', period: 'per organization / mo', desc: 'Custom enterprise integration with CI/CD & dedicated SLA.', features: ['Unlimited Scans & Users', 'Admin Console & Role Controls', 'Dedicated Gemini API Keys', 'Priority SLA Support', 'Custom Rules & Extensions'] },
  ];

  return (
    <Box minHeight="100vh" display="flex" flexDirection="column">
      <Navbar />
      <Container maxWidth="lg" sx={{ py: 8, flexGrow: 1 }}>
        <Box textAlign="center" maxWidth={750} mx="auto" mb={6}>
          <Typography variant="h2" fontWeight={800} mb={2}>
            Simple, Transparent <span className="gradient-text">Pricing</span>
          </Typography>
          <Typography variant="h6" color="text.secondary" fontWeight={400}>
            Choose the plan that fits your engineering team's scale and code quality standards.
          </Typography>
        </Box>

        <Grid container spacing={4} alignItems="stretch">
          {plans.map((p, i) => (
            <Grid item xs={12} md={4} key={i}>
              <Card sx={{ p: 2, height: '100%', border: p.popular ? '2px solid #6366f1' : undefined, position: 'relative' }}>
                {p.popular && (
                  <Chip label="MOST POPULAR" size="small" color="primary" sx={{ position: 'absolute', top: 16, right: 16, fontWeight: 800 }} />
                )}
                <CardContent display="flex" flexDirection="column">
                  <Typography variant="h5" fontWeight={800} mb={1}>{p.name}</Typography>
                  <Typography variant="body2" color="text.secondary" mb={3}>{p.desc}</Typography>

                  <Box display="flex" alignItems="baseline" gap={1} mb={3}>
                    <Typography variant="h3" fontWeight={800}>{p.price}</Typography>
                    <Typography variant="body2" color="text.secondary">{p.period}</Typography>
                  </Box>

                  <Stack spacing={1.5} mb={4}>
                    {p.features.map((f, idx) => (
                      <Box display="flex" alignItems="center" gap={1.5} key={idx}>
                        <Check size={18} color="#10b981" />
                        <Typography variant="body2">{f}</Typography>
                      </Box>
                    ))}
                  </Stack>

                  <Button
                    variant={p.popular ? 'contained' : 'outlined'}
                    fullWidth
                    onClick={() => navigate('/register')}
                    sx={{ mt: 'auto' }}
                  >
                    Get Started
                  </Button>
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

export default Pricing;
