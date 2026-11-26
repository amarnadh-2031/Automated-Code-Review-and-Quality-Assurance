import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Alert,
  AlertTitle,
  LinearProgress,
} from '@mui/material';
import {
  UploadCloud,
  FileCode,
  ShieldCheck,
  AlertTriangle,
  Zap,
  TrendingUp,
  ExternalLink,
  Trash2,
  Download,
  CheckCircle2,
  Clock,
  RefreshCw,
  BellRing,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip } from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import CircularScore from '../../components/common/CircularScore';
import api from '../../services/api';

const DeveloperDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchDashboardData(true);
    fetchNotifications();

    // Auto-polling every 4 seconds for live updates
    const interval = setInterval(() => {
      fetchDashboardData(false);
      fetchNotifications();
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async (initial = false) => {
    if (initial) setLoading(true);
    else setIsRefreshing(true);
    try {
      const response = await api.get('/analysis/dashboard');
      setStats(response.data);
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      // Limit to unread notifications for the alert dashboard panel
      setNotifications(response.data.filter(n => !n.read));
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  const handleMarkAsRead = async (id, e) => {
    e.stopPropagation();
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error('Failed to clear notification:', err);
    }
  };

  const handleDownloadReport = async (projectId, e) => {
    e.stopPropagation();
    try {
      const response = await api.get(`/reports/download/${projectId}`, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `CodePulse_Report_Project_${projectId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Failed to download report PDF:', err);
      alert('Failed to download PDF report. Please ensure the analysis has completed.');
    }
  };

  const handleDeleteProject = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this project review? All reports will be removed.')) {
      try {
        await api.delete(`/projects/${id}`);
        fetchDashboardData(false);
      } catch (err) {
        console.error('Failed to delete project:', err);
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return 'success';
      case 'QUEUED': return 'info';
      case 'PROCESSING': return 'warning';
      case 'REPORT_GENERATION': return 'secondary';
      case 'FAILED': return 'error';
      default: return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'REPORT_GENERATION': return 'Generating Report';
      case 'PROCESSING': return 'Analyzing AST';
      default: return status;
    }
  };

  return (
    <DashboardLayout>
      {/* Header Banner */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
        <Box>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Typography variant="h4" fontWeight={800} letterSpacing="-0.5px">
              Developer Dashboard
            </Typography>
            {isRefreshing && (
              <Box sx={{ animation: 'spin 2s linear infinite', display: 'flex', alignItems: 'center' }}>
                <RefreshCw size={16} color="#6366f1" />
              </Box>
            )}
          </Box>
          <Typography variant="body2" color="text.secondary">
            Real-time queue metrics, quality metrics, and anti-pattern oversight
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          onClick={() => navigate('/dashboard/upload')}
          startIcon={<UploadCloud size={20} />}
          sx={{
            background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
            boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)',
            '&:hover': {
              background: 'linear-gradient(135deg, #4f46e5 0%, #9333ea 100%)',
            }
          }}
        >
          Upload New Project
        </Button>
      </Box>

      {/* Notifications Alert Board */}
      {notifications.length > 0 && (
        <Box mb={4} display="flex" flexDirection="column" gap={1.5}>
          <Box display="flex" alignItems="center" gap={1} color="primary.main" mb={0.5}>
            <BellRing size={18} />
            <Typography variant="subtitle2" fontWeight={800}>
              Platform Alerts ({notifications.length})
            </Typography>
          </Box>
          {notifications.map((notif) => (
            <Alert
              key={notif.id}
              severity={notif.type.toLowerCase() === 'warning' ? 'warning' : notif.type.toLowerCase() === 'error' ? 'error' : 'success'}
              sx={{
                borderRadius: 3,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                border: '1px solid',
                borderColor: notif.type.toLowerCase() === 'warning' ? 'rgba(217, 119, 6, 0.2)' : notif.type.toLowerCase() === 'error' ? 'rgba(220, 38, 38, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                alignItems: 'center',
                '& .MuiAlert-message': { width: '100%' }
              }}
              iconMapping={{
                success: <CheckCircle2 size={20} color="#10b981" />,
                warning: <AlertTriangle size={20} color="#d97706" />,
                error: <X size={20} color="#dc2626" />
              }}
              action={
                <Box display="flex" alignItems="center" gap={1}>
                  {notif.type !== 'ERROR' && notif.projectId && (
                    <Button
                      size="small"
                      variant="outlined"
                      color="inherit"
                      onClick={(e) => handleDownloadReport(notif.projectId, e)}
                      startIcon={<Download size={14} />}
                      sx={{ borderRadius: 2, fontWeight: 700, textTransform: 'none' }}
                    >
                      Download Report
                    </Button>
                  )}
                  <IconButton
                    size="small"
                    color="inherit"
                    onClick={(e) => handleMarkAsRead(notif.id, e)}
                    sx={{ opacity: 0.7, '&:hover': { opacity: 1 } }}
                  >
                    <X size={16} />
                  </IconButton>
                </Box>
              }
            >
              <AlertTitle sx={{ fontWeight: 800 }}>
                {notif.type === 'ERROR' ? 'Analysis Failed' : 'Analysis Completed Successfully'}
              </AlertTitle>
              <Box display="flex" flexDirection="column" gap={0.5}>
                <Typography variant="body2">{notif.message}</Typography>
                {notif.type !== 'ERROR' && (
                  <Box display="flex" gap={2} mt={0.5}>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      Quality Score: <strong>{notif.qualityScore}%</strong>
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      Critical Issues: <strong style={{ color: '#ef4444' }}>{notif.criticalIssues}</strong>
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      Warnings: <strong style={{ color: '#f59e0b' }}>{notif.warnings}</strong>
                    </Typography>
                  </Box>
                )}
              </Box>
            </Alert>
          ))}
        </Box>
      )}

      {/* Statistics Cards Grid */}
      <Grid container spacing={3} mb={4}>
        {/* Core Stats */}
        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ p: 1, height: '100%' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1.5}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                  Total Projects
                </Typography>
                <Box sx={{ bgcolor: 'rgba(99, 102, 241, 0.15)', p: 1, borderRadius: 2.5, color: '#6366f1' }}>
                  <FileCode size={20} />
                </Box>
              </Box>
              <Typography variant="h4" fontWeight={800}>
                {stats?.totalProjects || 0}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {stats?.completedReports || 0} Scans Completed Successfully
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ p: 1, height: '100%', position: 'relative', overflow: 'hidden' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1.5}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                  Job Queue Status
                </Typography>
                <Box sx={{ bgcolor: stats?.projectsUnderAnalysis > 0 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)', p: 1, borderRadius: 2.5, color: stats?.projectsUnderAnalysis > 0 ? '#f59e0b' : '#10b981' }}>
                  <Clock size={20} />
                </Box>
              </Box>
              <Box display="flex" gap={3}>
                <Box>
                  <Typography variant="h4" fontWeight={800} color={stats?.projectsUnderAnalysis > 0 ? 'warning.main' : 'text.primary'}>
                    {stats?.projectsUnderAnalysis || 0}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Active Scans
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={800}>
                    {stats?.pendingJobs || 0}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Pending Jobs
                  </Typography>
                </Box>
              </Box>
              {stats?.projectsUnderAnalysis > 0 && (
                <LinearProgress color="warning" sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 4 }} />
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card sx={{ p: 1, height: '100%' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1.5}>
                <Typography variant="subtitle2" color="text.secondary" fontWeight={700}>
                  Average Code Quality
                </Typography>
                <Box sx={{ bgcolor: 'rgba(16, 185, 129, 0.15)', p: 1, borderRadius: 2.5, color: '#10b981' }}>
                  <TrendingUp size={20} />
                </Box>
              </Box>
              <Typography variant="h4" fontWeight={800} color="success.main">
                {stats?.averageCodeQualityScore || 0}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Vulnerability Shield Rating: <strong>{stats?.securityScore || 0}%</strong>
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Middle Row: Trend Line Chart & Circular Scores */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} md={8}>
          <Card sx={{ p: 2, height: '100%' }}>
            <CardContent display="flex" flexDirection="column">
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    Code Quality Trend
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Historical progression across recent project analysis runs
                  </Typography>
                </Box>
                <Chip icon={<Zap size={14} />} label="Live Analysis" size="small" color="primary" variant="outlined" sx={{ fontWeight: 800 }} />
              </Box>

              <Box height={260} mt={2}>
                {stats?.qualityTrends && stats.qualityTrends.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats.qualityTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                      <RechartsTooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none', color: '#fff' }}
                      />
                      <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 8 }} />
                      <Line type="monotone" dataKey="security" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <Box display="flex" justifyContent="center" alignItems="center" height="100%">
                    <Typography variant="body2" color="text.secondary">
                      No quality trends available. Please upload a project.
                    </Typography>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ p: 2, height: '100%' }}>
            <CardContent textAlign="center">
              <Typography variant="h6" fontWeight={700} mb={3}>
                Score Breakdown
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <CircularScore score={stats?.averageCodeQualityScore || 0} size={95} label="Overall" />
                </Grid>
                <Grid item xs={6}>
                  <CircularScore score={stats?.securityScore || 0} size={95} label="Security" />
                </Grid>
              </Grid>
              <Box mt={3} p={1.5} bgcolor="rgba(99, 102, 241, 0.05)" borderRadius={3} border="1px dashed rgba(99, 102, 241, 0.2)">
                <Typography variant="caption" color="text.secondary" display="block">
                  Critical Vulnerabilities Checked: <strong style={{ color: '#ef4444' }}>{stats?.criticalIssues || 0}</strong>
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                  High/Medium Warnings: <strong style={{ color: '#f59e0b' }}>{stats?.warnings || 0}</strong>
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Uploads & Reports Table */}
      <Card sx={{ p: 2 }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2.5}>
            <Typography variant="h6" fontWeight={700}>
              Recent Project Reviews
            </Typography>
            <Button size="small" variant="text" onClick={() => navigate('/dashboard/upload')} sx={{ fontWeight: 700 }}>
              Upload New
            </Button>
          </Box>

          <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ '& th': { fontWeight: 700, color: 'text.secondary', borderBottom: '1px solid rgba(148, 163, 184, 0.15)' } }}>
                  <TableCell>Project Name</TableCell>
                  <TableCell>Language Stack</TableCell>
                  <TableCell>Upload Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="center">Quality Score</TableCell>
                  <TableCell align="center">Critical Issues</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {stats?.recentUploads && stats.recentUploads.length > 0 ? (
                  stats.recentUploads.map((proj) => {
                    const isActive = proj.status === 'QUEUED' || proj.status === 'PROCESSING' || proj.status === 'REPORT_GENERATION';
                    return (
                      <TableRow
                        key={proj.id}
                        hover
                        onClick={() => !isActive && navigate(`/dashboard/analysis/${proj.id}`)}
                        sx={{
                          cursor: isActive ? 'not-allowed' : 'pointer',
                          '& td': { borderBottom: '1px solid rgba(148, 163, 184, 0.1)' }
                        }}
                      >
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight={700}>
                            {proj.projectName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={proj.language} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {new Date(proj.uploadDate).toLocaleDateString()}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getStatusLabel(proj.status)}
                            size="small"
                            color={getStatusColor(proj.status)}
                            sx={{ fontWeight: 800, fontSize: '0.65rem' }}
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Typography variant="subtitle2" fontWeight={800} color={proj.overallScore >= 80 ? 'success.main' : proj.overallScore ? 'warning.main' : 'text.secondary'}>
                            {proj.overallScore ? `${proj.overallScore}%` : '—'}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip
                            label={proj.criticalIssues || 0}
                            size="small"
                            color={proj.criticalIssues > 0 ? 'error' : 'default'}
                            sx={{ fontWeight: 700 }}
                          />
                        </TableCell>
                        <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                          {!isActive ? (
                            <>
                              <Tooltip title="Download Report">
                                <IconButton size="small" color="primary" onClick={(e) => handleDownloadReport(proj.id, e)}>
                                  <Download size={18} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="View Detailed Report">
                                <IconButton size="small" color="primary" onClick={() => navigate(`/dashboard/analysis/${proj.id}`)}>
                                  <ExternalLink size={18} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete Project">
                                <IconButton size="small" color="error" onClick={(e) => handleDeleteProject(proj.id, e)}>
                                  <Trash2 size={18} />
                                </IconButton>
                              </Tooltip>
                            </>
                          ) : (
                            <Box display="flex" alignItems="center" gap={1} color="text.secondary" sx={{ opacity: 0.6, fontSize: '0.8rem', pr: 1.5 }}>
                              <RefreshCw size={14} className="spin-animation" />
                              Scanning...
                            </Box>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="text.secondary">
                        No projects uploaded yet. Click "Upload New Project" to scan your code.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin-animation {
          animation: spin 2s linear infinite;
        }
      `}</style>
    </DashboardLayout>
  );
};

export default DeveloperDashboard;
