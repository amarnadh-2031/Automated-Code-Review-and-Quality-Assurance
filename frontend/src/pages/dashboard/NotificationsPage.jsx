import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  IconButton,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import {
  Bell,
  Check,
  CheckCheck,
  ShieldCheck,
  AlertTriangle,
  XCircle,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';

const NotificationsPage = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notifications');
      setNotifications(res.data);
      setError(null);
    } catch (err) {
      console.error('Failed to load notifications', err);
      setError('Failed to fetch notifications.');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(
        notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification read', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications(notifications.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all notifications read', err);
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'SUCCESS':
        return <ShieldCheck color="#22c55e" size={20} />;
      case 'WARNING':
        return <AlertTriangle color="#f59e0b" size={20} />;
      case 'ERROR':
        return <XCircle color="#ef4444" size={20} />;
      default:
        return <Bell color="#6366f1" size={20} />;
    }
  };

  return (
    <DashboardLayout>
      <Box mb={4} display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Notification Center
          </Typography>
          <Typography variant="body1" color="text.secondary">
            System alerts, scan completion summaries, and automated quality gate event logs.
          </Typography>
        </Box>
        <Box display="flex" gap={1.5}>
          <Button
            variant="outlined"
            startIcon={<CheckCheck size={18} />}
            onClick={handleMarkAllRead}
            disabled={notifications.every((n) => n.read)}
            sx={{ borderRadius: 2 }}
          >
            Mark All as Read
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={18} />}
            onClick={fetchNotifications}
            sx={{ borderRadius: 2 }}
          >
            Refresh
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box p={6} textAlign="center">
          <CircularProgress size={36} />
          <Typography variant="body2" color="text.secondary" mt={2}>
            Loading notifications...
          </Typography>
        </Box>
      ) : notifications.length === 0 ? (
        <Card sx={{ borderRadius: 3, p: 6, textAlign: 'center' }}>
          <Bell size={44} color="#94a3b8" style={{ marginBottom: 12, opacity: 0.5 }} />
          <Typography variant="h6" fontWeight={700}>
            No Notifications
          </Typography>
          <Typography variant="body2" color="text.secondary">
            You're all caught up! New scan completions and audit alerts will show up here.
          </Typography>
        </Card>
      ) : (
        <Box display="flex" flexDirection="column" gap={1.5}>
          {notifications.map((notif) => (
            <Card
              key={notif.id}
              sx={{
                borderRadius: 2.5,
                border: '1px solid',
                borderColor: notif.read ? 'rgba(255,255,255,0.06)' : 'rgba(99, 102, 241, 0.4)',
                bgcolor: notif.read ? 'background.paper' : 'rgba(99, 102, 241, 0.04)',
                transition: 'all 0.2s ease',
              }}
            >
              <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap={2}>
                  <Box display="flex" alignItems="flex-start" gap={2}>
                    <Box mt={0.5}>{getTypeIcon(notif.type)}</Box>
                    <Box>
                      <Typography variant="subtitle1" fontWeight={notif.read ? 600 : 700}>
                        {notif.message}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1.5} mt={0.8} flexWrap="wrap">
                        <Typography variant="caption" color="text.secondary">
                          {new Date(notif.createdAt).toLocaleString()}
                        </Typography>
                        {notif.qualityScore > 0 && (
                          <Chip
                            label={`Score: ${notif.qualityScore}/100`}
                            size="small"
                            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
                          />
                        )}
                        {(notif.criticalIssues ?? notif.criticalCount ?? 0) > 0 && (
                          <Chip
                            label={`${notif.criticalIssues ?? notif.criticalCount} Critical`}
                            size="small"
                            color="error"
                            sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
                          />
                        )}
                      </Box>
                    </Box>
                  </Box>

                  <Box display="flex" alignItems="center" gap={1}>
                    {notif.projectId && (
                      <Button
                        size="small"
                        variant="outlined"
                        endIcon={<ExternalLink size={14} />}
                        onClick={() => navigate(`/dashboard/analysis/${notif.projectId}`)}
                        sx={{ borderRadius: 1.5, fontSize: '0.75rem' }}
                      >
                        View Report
                      </Button>
                    )}
                    {!notif.read && (
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => handleMarkAsRead(notif.id)}
                        title="Mark as read"
                      >
                        <Check size={18} />
                      </IconButton>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </DashboardLayout>
  );
};

export default NotificationsPage;
