import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Container, IconButton } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, Sun, Moon, ShieldCheck, ArrowRight } from 'lucide-react';
import { useThemeMode } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { mode, toggleTheme } = useThemeMode();
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <AppBar
      position="sticky"
      sx={{
        background: mode === 'dark' ? 'rgba(11, 15, 25, 0.8)' : 'rgba(255, 255, 255, 0.8)',
        backdropFilter: 'blur(16px)',
        borderBottom: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(226, 232, 240, 0.8)',
        boxShadow: 'none',
        color: 'text.primary',
      }}
    >
      <Container maxWidth="xl">
        <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
          {/* Logo */}
          <Box display="flex" alignItems="center" gap={1.5} component={Link} to="/" sx={{ textDecoration: 'none', color: 'inherit' }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
              }}
            >
              <Activity color="#ffffff" size={24} />
            </Box>
            <Typography variant="h5" fontWeight={800} letterSpacing="-0.5px">
              Code<span className="gradient-text">Pulse</span>
            </Typography>
          </Box>

          {/* Links */}
          <Box display={{ xs: 'none', md: 'flex' }} alignItems="center" gap={4}>
            <Button component={Link} to="/" color="inherit" sx={{ fontWeight: 500 }}>
              Home
            </Button>
            <Button component={Link} to="/features" color="inherit" sx={{ fontWeight: 500 }}>
              Features
            </Button>
            <Button component={Link} to="/about" color="inherit" sx={{ fontWeight: 500 }}>
              About
            </Button>
            <Button component={Link} to="/pricing" color="inherit" sx={{ fontWeight: 500 }}>
              Pricing
            </Button>
            <Button component={Link} to="/contact" color="inherit" sx={{ fontWeight: 500 }}>
              Contact
            </Button>
          </Box>

          {/* Action Buttons */}
          <Box display="flex" alignItems="center" gap={1.5}>
            <IconButton onClick={toggleTheme} color="inherit" sx={{ border: '1px solid rgba(148, 163, 184, 0.2)' }}>
              {mode === 'dark' ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="#6366f1" />}
            </IconButton>

            {user ? (
              <Button
                variant="contained"
                onClick={() => navigate(user.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard')}
                endIcon={<ArrowRight size={18} />}
              >
                Go to Dashboard
              </Button>
            ) : (
              <>
                <Button component={Link} to="/login" color="inherit">
                  Log In
                </Button>
                <Button
                  component={Link}
                  to="/register"
                  variant="contained"
                  sx={{
                    background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                  }}
                >
                  Get Started
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
