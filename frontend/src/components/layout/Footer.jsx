import React from 'react';
import { Box, Container, Typography, Grid, Link as MuiLink } from '@mui/material';
import { Activity, ShieldCheck, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        py: 6,
        mt: 8,
        borderTop: '1px solid rgba(148, 163, 184, 0.15)',
        background: 'rgba(15, 23, 42, 0.03)',
      }}
    >
      <Container maxWidth="xl">
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Box display="flex" alignItems="center" gap={1.5} mb={2}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Activity color="#ffffff" size={20} />
              </Box>
              <Typography variant="h6" fontWeight={800}>
                CodePulse
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320 }}>
              An Intelligent Automated Code Review & Quality Assurance Platform built for modern software teams and enterprise developers.
            </Typography>
          </Grid>

          <Grid item xs={6} md={2.5}>
            <Typography variant="subtitle2" fontWeight={700} mb={2} color="text.primary">
              Product
            </Typography>
            <Box display="flex" flexDirection="column" gap={1}>
              <MuiLink component={Link} to="/features" color="text.secondary" underline="hover">
                Static Analysis
              </MuiLink>
              <MuiLink component={Link} to="/features" color="text.secondary" underline="hover">
                Anti-Pattern Detection
              </MuiLink>
              <MuiLink component={Link} to="/features" color="text.secondary" underline="hover">
                AI Code Suggestions
              </MuiLink>
              <MuiLink component={Link} to="/pricing" color="text.secondary" underline="hover">
                SaaS Pricing
              </MuiLink>
            </Box>
          </Grid>

          <Grid item xs={6} md={2.5}>
            <Typography variant="subtitle2" fontWeight={700} mb={2} color="text.primary">
              Company
            </Typography>
            <Box display="flex" flexDirection="column" gap={1}>
              <MuiLink component={Link} to="/about" color="text.secondary" underline="hover">
                About CodePulse
              </MuiLink>
              <MuiLink component={Link} to="/contact" color="text.secondary" underline="hover">
                Contact & Support
              </MuiLink>
              <MuiLink component={Link} to="/login" color="text.secondary" underline="hover">
                Developer Portal
              </MuiLink>
            </Box>
          </Grid>

          <Grid item xs={12} md={3}>
            <Typography variant="subtitle2" fontWeight={700} mb={2} color="text.primary">
              Supported Stacks
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Java 17/21, Spring Boot, React.js, JavaScript, TypeScript, Python & REST Microservices.
            </Typography>
          </Grid>
        </Grid>

        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          pt={4}
          mt={4}
          borderTop="1px solid rgba(148, 163, 184, 0.1)"
          flexWrap="wrap"
          gap={2}
        >
          <Typography variant="caption" color="text.secondary">
            © {new Date().getFullYear()} CodePulse Inc. All rights reserved.
          </Typography>
          <Typography variant="caption" color="text.secondary" display="flex" alignItems="center" gap={0.5}>
            Built with Spring Boot & React
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
