import React, { useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Chip,
  Badge,
} from '@mui/material';
import {
  LayoutDashboard,
  UploadCloud,
  FileCode,
  ShieldCheck,
  Users,
  LogOut,
  Sun,
  Moon,
  Activity,
  Bell,
  User as UserIcon,
} from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useThemeMode } from '../../context/ThemeContext';
import api from '../../services/api';

const drawerWidth = 260;

const DashboardLayout = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const { mode, toggleTheme } = useThemeMode();
  const navigate = useNavigate();
  const location = useLocation();

  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  const [unreadCount, setUnreadCount] = useState(0);

  React.useEffect(() => {
    // Poll unread notifications count
    const fetchUnread = async () => {
      try {
        const token = localStorage.getItem('codepulse_token');
        if (!token) return;
        const res = await api.get('/notifications/unread-count');
        const count = res.data;
        setUnreadCount(typeof count === 'number' ? count : 0);
      } catch (e) {
        // quiet fallback
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { label: 'Overview Dashboard', icon: <LayoutDashboard size={19} />, path: '/dashboard' },
    { label: 'Projects Repository', icon: <FileCode size={19} />, path: '/dashboard/projects' },
    { label: 'Upload Code (ZIP/Git)', icon: <UploadCloud size={19} />, path: '/dashboard/upload' },
    { label: 'Scan Queue', icon: <Activity size={19} />, path: '/dashboard/queue' },
    { label: 'Security Analysis', icon: <ShieldCheck size={19} />, path: '/dashboard/security' },
    { label: 'Quality Analytics', icon: <Activity size={19} />, path: '/dashboard/analytics' },
    { label: 'PDF Reports', icon: <FileCode size={19} />, path: '/dashboard/reports' },
    { label: 'CI/CD Pipelines', icon: <FileCode size={19} />, path: '/dashboard/cicd' },
    { label: 'Team & Access', icon: <Users size={19} />, path: '/dashboard/team' },
    { label: 'Notifications', icon: <Bell size={19} />, path: '/dashboard/notifications', badge: unreadCount },
    { label: 'Settings & Audit', icon: <ShieldCheck size={19} />, path: '/dashboard/settings' },
  ];

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Top App Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
          bgcolor: mode === 'dark' ? 'rgba(15, 23, 42, 0.85)' : 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(16px)',
          borderBottom: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(226, 232, 240, 0.8)',
          boxShadow: 'none',
          color: 'text.primary',
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Typography variant="h6" fontWeight={700}>
            {isAdmin ? 'Admin Portal' : 'Developer Console'}
          </Typography>

          <Box display="flex" alignItems="center" gap={2}>
            <IconButton onClick={toggleTheme} color="inherit" size="small">
              {mode === 'dark' ? <Sun size={20} color="#fbbf24" /> : <Moon size={20} color="#6366f1" />}
            </IconButton>

            <IconButton color="inherit" size="small" onClick={() => navigate('/dashboard/notifications')}>
              <Badge badgeContent={unreadCount} color="error" max={99}>
                <Bell size={20} />
              </Badge>
            </IconButton>

            <Box display="flex" alignItems="center" gap={1.5} onClick={handleMenuOpen} sx={{ cursor: 'pointer' }}>
              <Avatar
                sx={{
                  bgcolor: isAdmin ? '#a855f7' : '#6366f1',
                  width: 36,
                  height: 36,
                  fontWeight: 700,
                  fontSize: '0.9rem',
                }}
              >
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </Avatar>
              <Box display={{ xs: 'none', md: 'block' }}>
                <Typography variant="subtitle2" fontWeight={700} lineHeight={1.2}>
                  {user?.name || 'Developer'}
                </Typography>
                <Chip
                  label={user?.role || 'DEVELOPER'}
                  size="small"
                  sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800, mt: 0.2 }}
                  color={isAdmin ? 'secondary' : 'primary'}
                />
              </Box>
            </Box>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              PaperProps={{
                sx: { width: 180, mt: 1, borderRadius: 3 },
              }}
            >
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <LogOut size={18} color="#ef4444" />
                </ListItemIcon>
                <Typography color="error" fontWeight={600}>
                  Logout
                </Typography>
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            bgcolor: mode === 'dark' ? '#0f172a' : '#ffffff',
            borderRight: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(226, 232, 240, 0.8)',
          },
        }}
      >
        <Box p={2.5} display="flex" alignItems="center" gap={1.5} component={Link} to="/" sx={{ textDecoration: 'none', color: 'inherit' }}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2.5,
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)',
            }}
          >
            <Activity color="#ffffff" size={22} />
          </Box>
          <Typography variant="h6" fontWeight={800} letterSpacing="-0.5px">
            Code<span className="gradient-text">Pulse</span>
          </Typography>
        </Box>

        <Divider sx={{ opacity: 0.1 }} />

        <List sx={{ px: 1.5, py: 2 }}>
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <ListItem key={item.path} disablePadding sx={{ mb: 1 }}>
                <ListItemButton
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: 2.5,
                    bgcolor: active ? (mode === 'dark' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(99, 102, 241, 0.08)') : 'transparent',
                    color: active ? 'primary.main' : 'text.secondary',
                    '&:hover': {
                      bgcolor: mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                    },
                  }}
                >
                  <ListItemIcon sx={{ color: active ? 'primary.main' : 'text.secondary', minWidth: 38 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontWeight: active ? 700 : 500, fontSize: '0.88rem' }}
                  />
                  {item.badge > 0 && (
                    <Chip
                      label={item.badge}
                      size="small"
                      color="error"
                      sx={{ height: 18, fontSize: '0.65rem', fontWeight: 800, ml: 1 }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>

        <Box sx={{ mt: 'auto', p: 2 }}>
          <Box
            p={2}
            borderRadius={3}
            sx={{
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
            }}
          >
            <Typography variant="subtitle2" fontWeight={700} color="primary">
              AI Review Active
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Gemini AI Code Assistant connected and monitoring scans.
            </Typography>
          </Box>
        </Box>
      </Drawer>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default DashboardLayout;
