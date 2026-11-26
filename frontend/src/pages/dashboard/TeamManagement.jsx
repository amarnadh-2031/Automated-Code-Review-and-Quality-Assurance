import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  IconButton,
  Avatar,
  CircularProgress,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  Users,
  Shield,
  UserCheck,
  Mail,
  Calendar,
  Trash2,
  RefreshCw,
  Plus,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const TeamManagement = () => {
  const { user } = useAuth();
  const [teamMembers, setTeamMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/users');
      setTeamMembers(res.data);
      setError(null);
    } catch (err) {
      console.error('Failed to load team members', err);
      // Fallback for non-admin viewers to see self
      if (user) {
        setTeamMembers([{ id: user.id, name: user.name, email: user.email, role: user.role, createdAt: new Date().toISOString() }]);
      }
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!window.confirm(`Delete user account "${name}"?`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setTeamMembers(teamMembers.filter((m) => m.id !== id));
    } catch (err) {
      alert('Failed to delete user: ' + (err.response?.data?.error || err.message));
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'ADMIN':
        return <Chip label="Admin" size="small" color="secondary" sx={{ fontWeight: 800 }} />;
      case 'PROJECT_MANAGER':
        return <Chip label="Project Manager" size="small" color="info" sx={{ fontWeight: 700 }} />;
      default:
        return <Chip label="Developer" size="small" color="primary" sx={{ fontWeight: 700 }} />;
    }
  };

  return (
    <DashboardLayout>
      <Box mb={4} display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Team & Engineering Roles Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage engineering workspace permissions, role assignments, and developer remediation ownership.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshCw size={18} />}
          onClick={fetchUsers}
          sx={{ borderRadius: 2 }}
        >
          Refresh Team
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Team Summary Cards */}
      <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3, 1fr)' }} gap={2.5} mb={4}>
        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>Total Workspace Members</Typography>
            <Typography variant="h3" fontWeight={800} mt={1}>{teamMembers.length}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>Developers & Contributors</Typography>
            <Typography variant="h3" fontWeight={800} color="#6366f1" mt={1}>
              {teamMembers.filter((m) => m.role === 'DEVELOPER').length}
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>Administrators & Leads</Typography>
            <Typography variant="h3" fontWeight={800} color="#a855f7" mt={1}>
              {teamMembers.filter((m) => m.role === 'ADMIN' || m.role === 'PROJECT_MANAGER').length}
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Team Members Table */}
      <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
        {loading ? (
          <Box p={6} textAlign="center">
            <CircularProgress size={36} />
            <Typography variant="body2" color="text.secondary" mt={2}>
              Loading team directory...
            </Typography>
          </Box>
        ) : (
          <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                  <TableCell sx={{ fontWeight: 700 }}>Team Member</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Email Address</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Role & Permissions</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Member Since</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {teamMembers.map((member) => (
                  <TableRow key={member.id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Avatar
                          sx={{
                            bgcolor: member.role === 'ADMIN' ? '#a855f7' : member.role === 'PROJECT_MANAGER' ? '#0ea5e9' : '#6366f1',
                            width: 36,
                            height: 36,
                            fontWeight: 700,
                            fontSize: '0.9rem',
                          }}
                        >
                          {member.name ? member.name.charAt(0).toUpperCase() : 'U'}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" fontWeight={700}>
                            {member.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            ID: #{member.id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={0.8}>
                        <Mail size={14} color="#94a3b8" />
                        <Typography variant="body2">{member.email}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{getRoleBadge(member.role)}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={0.8}>
                        <Calendar size={14} color="#94a3b8" />
                        <Typography variant="body2" color="text.secondary">
                          {member.createdAt ? new Date(member.createdAt).toLocaleDateString() : 'N/A'}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      {user?.role === 'ADMIN' && member.id !== user.id && (
                        <Tooltip title="Delete user">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteUser(member.id, member.name)}
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </DashboardLayout>
  );
};

export default TeamManagement;
