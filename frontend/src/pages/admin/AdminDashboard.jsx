import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Tooltip,
  Button,
  LinearProgress,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  Users,
  FileCode,
  ShieldAlert,
  Trash2,
  Activity,
  Clock,
  TrendingUp,
  Download,
  RefreshCw,
  XCircle,
  Mail,
  Zap,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState(null);
  const [globalQueue, setGlobalQueue] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchAdminData(true);

    // Auto-polling interval (every 3 seconds) to keep admin oversight live
    const interval = setInterval(() => {
      fetchAdminData(false);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const fetchAdminData = async (initial = false) => {
    if (initial) setLoading(true);
    else setIsRefreshing(true);
    try {
      const usersRes = await api.get('/admin/users');
      setUsers(usersRes.data);

      const projectsRes = await api.get('/projects');
      setProjects(projectsRes.data);

      const statsRes = await api.get('/admin/statistics');
      setStats(statsRes.data);

      const queueRes = await api.get('/analysis/queue');
      setGlobalQueue(queueRes.data);

      const workersRes = await api.get('/admin/workers');
      setWorkers(workersRes.data);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user? All associated projects and reports will be permanently removed.')) {
      try {
        await api.delete(`/admin/users/${id}`);
        fetchAdminData(false);
      } catch (err) {
        console.error('Failed to delete user:', err);
      }
    }
  };

  const handleDeleteProject = async (id) => {
    if (window.confirm('Delete this project scan from the system?')) {
      try {
        await api.delete(`/projects/${id}`);
        fetchAdminData(false);
      } catch (err) {
        console.error('Failed to delete project:', err);
      }
    }
  };

  const handleCancelJob = async (jobId) => {
    setActionLoading(jobId);
    try {
      await api.post(`/analysis/queue/cancel/${jobId}`);
      await fetchAdminData(false);
    } catch (err) {
      alert('Failed to cancel job: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleRetryJob = async (jobId) => {
    setActionLoading(jobId);
    try {
      await api.post(`/analysis/queue/retry/${jobId}`);
      await fetchAdminData(false);
    } catch (err) {
      alert('Failed to retry job: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownloadReport = async (jobId, projectName) => {
    try {
      const response = await api.get(`/analysis/queue/report/download/${jobId}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `CodePulse_AdminReport_${projectName.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      alert('Failed to download report PDF.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return 'success';
      case 'QUEUED': return 'primary';
      case 'WAITING_FOR_PROCESSING': return 'warning';
      case 'PROCESSING': return 'warning';
      case 'AI_ANALYSIS_IN_PROGRESS': return 'secondary';
      case 'GENERATING_REPORT': return 'secondary';
      case 'FAILED': return 'error';
      default: return 'default';
    }
  };

  return (
    <DashboardLayout>
      <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
        <Box>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Typography variant="h4" fontWeight={800} letterSpacing="-0.5px">
              Admin Monitoring Dashboard
            </Typography>
            {isRefreshing && (
              <Box sx={{ animation: 'spin 1.5s linear infinite', display: 'flex', alignItems: 'center' }}>
                <RefreshCw size={18} color="#a855f7" />
              </Box>
            )}
          </Box>
          <Typography variant="body2" color="text.secondary">
            Company-level worker threads activity, global analysis queue, and system-wide metrics.
          </Typography>
        </Box>
      </Box>

      {loading ? (
        <Box p={6} textAlign="center">
          <CircularProgress size={40} sx={{ mb: 2 }} />
          <Typography color="text.secondary">Loading System Oversight Data...</Typography>
        </Box>
      ) : (
        <>
          {/* Admin Stats Grid */}
          <Grid container spacing={3} mb={4}>
            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ p: 1, borderRadius: 3 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                      Total Developers
                    </Typography>
                    <Box sx={{ bgcolor: 'rgba(168, 85, 247, 0.12)', p: 1, borderRadius: 2.5, color: '#a855f7' }}>
                      <Users size={18} />
                    </Box>
                  </Box>
                  <Typography variant="h4" fontWeight={800}>
                    {stats?.totalDevelopers || users.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Active Accounts in the Company
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ p: 1, borderRadius: 3 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                      Total Uploaded Projects
                    </Typography>
                    <Box sx={{ bgcolor: 'rgba(99, 102, 241, 0.12)', p: 1, borderRadius: 2.5, color: '#6366f1' }}>
                      <FileCode size={18} />
                    </Box>
                  </Box>
                  <Typography variant="h4" fontWeight={800}>
                    {stats?.totalProjects || projects.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stats?.completedReports || 0} Reviews Completed
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ p: 1, borderRadius: 3 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                      Avg Scan Duration
                    </Typography>
                    <Box sx={{ bgcolor: 'rgba(16, 185, 129, 0.12)', p: 1, borderRadius: 2.5, color: '#10b981' }}>
                      <Clock size={18} />
                    </Box>
                  </Box>
                  <Typography variant="h4" fontWeight={800} color="success.main">
                    {stats?.averageProcessingTime || 45.0}s
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Static scans & AI Review compilation
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card sx={{ p: 1, borderRadius: 3 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                      Review Failures
                    </Typography>
                    <Box sx={{ bgcolor: 'rgba(239, 68, 68, 0.12)', p: 1, borderRadius: 2.5, color: '#ef4444' }}>
                      <ShieldAlert size={18} />
                    </Box>
                  </Box>
                  <Typography variant="h4" fontWeight={800} color={stats?.failedJobs > 0 ? 'error.main' : 'text.primary'}>
                    {stats?.failedJobs || 0}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Failed analysis runs / retryable
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Background Worker Threads Monitor */}
          <Card sx={{ p: 2, mb: 4, borderRadius: 3, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                <Box sx={{ color: 'secondary.main', display: 'flex' }}><Zap size={22} /></Box>
                <Typography variant="h6" fontWeight={700}>
                  Background Workers Activity Monitor
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Configured Thread Pool size: <strong>{workers.length} parallel workers</strong>. Inspect tasks processed by each background worker thread.
              </Typography>

              <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid rgba(226, 232, 240, 0.8)', borderRadius: 2 }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: 'rgba(168, 85, 247, 0.05)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Worker Thread Name</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Current Job / Project</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Step Details</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} width="25%">Progress Bar</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {workers.map((worker) => {
                      const isBusy = worker.status === 'BUSY';
                      return (
                        <TableRow key={worker.id} hover>
                          <TableCell sx={{ fontWeight: 600, py: 1.5 }}>
                            {worker.name}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={worker.status}
                              size="small"
                              color={isBusy ? 'secondary' : 'default'}
                              sx={{ fontWeight: 800, fontSize: '0.65rem', borderRadius: 1.5 }}
                            />
                          </TableCell>
                          <TableCell>
                            {isBusy ? (
                              <Typography variant="body2" fontWeight={700}>
                                {worker.projectName}
                              </Typography>
                            ) : (
                              <Typography variant="body2" color="text.secondary">--</Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            {isBusy ? (
                              <Typography variant="caption" color="text.primary">
                                {worker.step || 'Starting analysis...'}
                              </Typography>
                            ) : (
                              <Typography variant="caption" color="text.secondary">Waiting for code scans</Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            {isBusy ? (
                              <Box>
                                <Box display="flex" justifyContent="space-between" mb={0.5}>
                                  <Typography variant="caption" color="text.secondary">Running</Typography>
                                  <Typography variant="caption" color="primary" fontWeight={700}>{worker.progress}%</Typography>
                                </Box>
                                <LinearProgress variant="determinate" value={worker.progress} color="secondary" sx={{ height: 4, borderRadius: 2 }} />
                              </Box>
                            ) : (
                              <Typography variant="caption" color="text.secondary">--</Typography>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {/* Global Review Queue */}
          <Card sx={{ p: 2, mb: 4, borderRadius: 3, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2}>
                Global Review Queue & Platform Audits ({globalQueue.length})
              </Typography>

              <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid rgba(226, 232, 240, 0.8)', borderRadius: 2 }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'rgba(99, 102, 241, 0.05)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Developer</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Project / Stack</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Queue Pos / Status</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Task Step / Progress</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Email Notification</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} align="right">Oversight Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {globalQueue.map((job) => {
                      const isPending = ['QUEUED', 'WAITING_FOR_PROCESSING', 'PROCESSING', 'AI_ANALYSIS_IN_PROGRESS', 'GENERATING_REPORT'].includes(job.status);
                      const isFailed = job.status === 'FAILED';
                      const isCompleted = job.status === 'COMPLETED';
                      const emailFailed = job.emailStatus === 'FAILED';

                      return (
                        <TableRow key={job.id} hover>
                          <TableCell>
                            <Typography variant="body2" fontWeight={700}>
                              {job.userName || 'Developer'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              Email: {job.emailStatus ? job.emailStatus === 'SENT' ? 'Sent ✓' : 'Alert Pending' : 'N/A'}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="subtitle2" fontWeight={700}>
                              {job.projectName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Stack: {job.technology} • File: {job.fileName}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box display="flex" flexDirection="column" gap={0.5}>
                              <Box>
                                <Chip
                                  label={job.status}
                                  size="small"
                                  color={getStatusColor(job.status)}
                                  sx={{ fontWeight: 800, fontSize: '0.65rem', borderRadius: 1.5 }}
                                />
                              </Box>
                              {job.queuePosition > 0 && (
                                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                  Queue Position: #{job.queuePosition}
                                </Typography>
                              )}
                            </Box>
                          </TableCell>
                          <TableCell width="25%">
                            <Box display="flex" flexDirection="column" gap={0.5}>
                              <Box display="flex" justifyContent="space-between">
                                <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 160 }}>
                                  {job.currentProcessingStep || 'Ready'}
                                </Typography>
                                <Typography variant="caption" fontWeight={700}>{job.progressPercentage}%</Typography>
                              </Box>
                              <LinearProgress
                                variant="determinate"
                                value={job.progressPercentage}
                                color={isFailed ? 'error' : isCompleted ? 'success' : 'primary'}
                                sx={{ height: 4, borderRadius: 2 }}
                              />
                            </Box>
                          </TableCell>
                          <TableCell>
                            {job.emailStatus ? (
                              <Chip
                                label={job.emailStatus}
                                size="small"
                                variant="outlined"
                                color={job.emailStatus === 'SENT' ? 'success' : job.emailStatus === 'FAILED' ? 'error' : 'default'}
                                sx={{ fontWeight: 700 }}
                              />
                            ) : (
                              <Typography variant="caption" color="text.secondary">--</Typography>
                            )}
                          </TableCell>
                          <TableCell align="right">
                            <Box display="inline-flex" gap={1}>
                              {isPending && (
                                <Tooltip title="Force terminate scan task">
                                  <IconButton
                                    size="small"
                                    color="error"
                                    disabled={actionLoading === job.id}
                                    onClick={() => handleCancelJob(job.id)}
                                    sx={{ border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 2 }}
                                  >
                                    <XCircle size={15} />
                                  </IconButton>
                                </Tooltip>
                              )}
                              {(isFailed || emailFailed) && (
                                <Tooltip title={emailFailed ? 'Retry email report delivery' : 'Rerun full scan'}>
                                  <IconButton
                                    size="small"
                                    color="primary"
                                    disabled={actionLoading === job.id}
                                    onClick={() => handleRetryJob(job.id)}
                                    sx={{ border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: 2 }}
                                  >
                                    <RefreshCw size={15} />
                                  </IconButton>
                                </Tooltip>
                              )}
                              {isCompleted && job.hasReport && (
                                <>
                                  <Tooltip title="View Quality Analysis Result">
                                    <Button
                                      variant="outlined"
                                      color="secondary"
                                      size="small"
                                      onClick={() => navigate(`/dashboard/analysis/${job.projectId}`)}
                                      sx={{ textTransform: 'none', py: 0.25, borderRadius: 1.5, fontSize: '0.75rem' }}
                                    >
                                      View
                                    </Button>
                                  </Tooltip>
                                  <Tooltip title="Download Report PDF">
                                    <IconButton
                                      size="small"
                                      color="primary"
                                      onClick={() => handleDownloadReport(job.id, job.projectName)}
                                      sx={{ border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: 2 }}
                                    >
                                      <Download size={14} />
                                    </IconButton>
                                  </Tooltip>
                                </>
                              )}
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>

          {/* User Management */}
          <Card sx={{ p: 2, borderRadius: 3, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} mb={2}>
                Developer Access Controls ({users.length})
              </Typography>

              <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid rgba(226, 232, 240, 0.8)', borderRadius: 2 }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: 'rgba(0, 0, 0, 0.02)' }}>
                    <TableRow sx={{ '& th': { fontWeight: 700, color: 'text.secondary' } }}>
                      <TableCell>ID</TableCell>
                      <TableCell>Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Joined Date</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id} hover>
                        <TableCell>{u.id}</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>{u.name}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Chip
                            label={u.role}
                            size="small"
                            color={u.role === 'ADMIN' ? 'secondary' : 'primary'}
                            sx={{ fontWeight: 800, fontSize: '0.65rem' }}
                          />
                        </TableCell>
                        <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell align="right">
                          {u.email !== 'admin@codepulse.io' ? (
                            <Tooltip title="Delete Developer Account">
                              <IconButton size="small" color="error" onClick={() => handleDeleteUser(u.id)}>
                                <Trash2 size={16} />
                              </IconButton>
                            </Tooltip>
                          ) : (
                            <Typography variant="caption" color="text.secondary">Protected Root</Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </>
      )}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 2s linear infinite;
        }
      `}</style>
    </DashboardLayout>
  );
};

export default AdminDashboard;
