import React, { useEffect, useState } from 'react';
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
  LinearProgress,
  Chip,
  IconButton,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  Play,
  XCircle,
  RefreshCw,
  FileCode,
  Download,
  AlertTriangle,
  Clock,
  CheckCircle,
  Server,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';

const ReviewQueue = () => {
  const navigate = useNavigate();
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const fetchQueue = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const response = await api.get('/analysis/queue');
      setQueue(response.data);
      setError('');
    } catch (err) {
      console.error('Failed to fetch review queue', err);
      setError('Could not fetch active review queue. Checking server connection...');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue(true);

    // Dynamic real-time polling every 3 seconds to reflect background worker changes
    const interval = setInterval(() => {
      fetchQueue(false);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleCancel = async (jobId) => {
    setActionLoading(jobId);
    try {
      await api.post(`/analysis/queue/cancel/${jobId}`);
      await fetchQueue(false);
    } catch (err) {
      alert('Failed to cancel job: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleRetry = async (jobId) => {
    setActionLoading(jobId);
    try {
      await api.post(`/analysis/queue/retry/${jobId}`);
      await fetchQueue(false);
    } catch (err) {
      alert('Failed to retry job: ' + (err.response?.data?.message || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleDownload = async (jobId, projectName) => {
    try {
      const response = await api.get(`/analysis/queue/report/download/${jobId}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `CodePulse_Report_${projectName.replace(/\s+/g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      alert('Failed to download report PDF. Ensure it generated successfully.');
    }
  };

  const getStatusChip = (status) => {
    let color = 'default';
    let label = status;
    let icon = <Clock size={14} />;

    switch (status) {
      case 'UPLOADED':
        color = 'info';
        label = 'Uploaded';
        break;
      case 'QUEUED':
        color = 'primary';
        label = 'Queued';
        break;
      case 'WAITING_FOR_PROCESSING':
        color = 'warning';
        label = 'Waiting';
        break;
      case 'PROCESSING':
        color = 'warning';
        label = 'Processing';
        icon = <RefreshCw size={14} className="spin" />;
        break;
      case 'AI_ANALYSIS_IN_PROGRESS':
        color = 'secondary';
        label = 'AI Analyzing';
        icon = <Server size={14} className="spin" />;
        break;
      case 'GENERATING_REPORT':
        color = 'secondary';
        label = 'Generating Report';
        icon = <FileCode size={14} className="spin" />;
        break;
      case 'COMPLETED':
        color = 'success';
        label = 'Completed';
        icon = <CheckCircle size={14} />;
        break;
      case 'FAILED':
        color = 'error';
        label = 'Failed';
        icon = <AlertTriangle size={14} />;
        break;
      default:
        break;
    }

    return (
      <Chip
        icon={icon}
        label={label}
        color={color}
        size="small"
        sx={{ fontWeight: 700, borderRadius: 2, px: 0.5 }}
      />
    );
  };

  const formatBytes = (bytes) => {
    if (bytes === 0 || !bytes) return '0 Bytes';
    const k = 1024;
    const dm = 2;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleString();
  };

  const isCancelable = (status) => {
    return ['QUEUED', 'WAITING_FOR_PROCESSING', 'PROCESSING', 'AI_ANALYSIS_IN_PROGRESS', 'GENERATING_REPORT'].includes(status);
  };

  return (
    <DashboardLayout>
      <Box pt={2}>
        <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h4" fontWeight={800}>
              My Review Queue
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Track the live progress of code review and automated quality audits running in the background.
            </Typography>
          </Box>
          <Button
            variant="outlined"
            onClick={() => navigate('/dashboard/upload')}
            sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
          >
            Upload New Project
          </Button>
        </Box>

        {error && (
          <Alert severity="warning" sx={{ mb: 3, borderRadius: 2.5 }}>
            {error}
          </Alert>
        )}

        <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}>
          <CardContent sx={{ p: 0 }}>
            {loading ? (
              <Box p={4} textAlign="center">
                <Typography color="text.secondary">Loading Review Queue...</Typography>
                <LinearProgress sx={{ mt: 2, height: 4, borderRadius: 2 }} />
              </Box>
            ) : queue.length === 0 ? (
              <Box p={8} textAlign="center">
                <Box
                  sx={{
                    width: 72,
                    height: 72,
                    borderRadius: '50%',
                    bgcolor: 'rgba(99, 102, 241, 0.1)',
                    color: 'primary.main',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 3,
                  }}
                >
                  <Server size={32} />
                </Box>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                  Queue is empty
                </Typography>
                <Typography variant="body2" color="text.secondary" maxWidth={400} mx="auto" mb={3}>
                  You don't have any projects currently being scanned. Upload your repository or ZIP files to start.
                </Typography>
                <Button
                  variant="contained"
                  onClick={() => navigate('/dashboard/upload')}
                  sx={{ borderRadius: 2.5, px: 4 }}
                >
                  Upload Project
                </Button>
              </Box>
            ) : (
              <TableContainer component={Paper} elevation={0}>
                <Table>
                  <TableHead sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.01)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Project / Stack</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Upload Details</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status / Queue Position</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Progress & Current Step</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {queue.map((job) => {
                      const cancelable = isCancelable(job.status);
                      const failed = job.status === 'FAILED';
                      const completed = job.status === 'COMPLETED';

                      return (
                        <TableRow key={job.id} hover>
                          <TableCell>
                            <Typography variant="subtitle2" fontWeight={700}>
                              {job.projectName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              Technology: {job.technology}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="body2" fontWeight={500} color="text.primary">
                              {job.fileName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                              Size: {formatBytes(job.fileSize)} • {formatDate(job.createdAt)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Box display="flex" flexDirection="column" gap={0.5}>
                              <Box>{getStatusChip(job.status)}</Box>
                              {job.queuePosition > 0 && (
                                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                  Queue Position: #{job.queuePosition}
                                </Typography>
                              )}
                              {job.emailStatus && (
                                <Typography variant="caption" color={job.emailStatus === 'SENT' ? 'success.main' : 'error.main'} fontWeight={700}>
                                  Email: {job.emailStatus === 'SENT' ? 'Sent ✓' : job.emailStatus === 'FAILED' ? 'Failed ✗' : job.emailStatus}
                                </Typography>
                              )}
                            </Box>
                          </TableCell>
                          <TableCell sx={{ width: '30%' }}>
                            <Box display="flex" flexDirection="column" gap={0.8}>
                              <Box display="flex" justifyContent="space-between" alignItems="center">
                                <Typography variant="caption" color="text.secondary" fontWeight={500} noWrap sx={{ maxWidth: 220 }}>
                                  {job.currentProcessingStep || 'Ready to analyze'}
                                </Typography>
                                <Typography variant="caption" fontWeight={700} color="primary">
                                  {job.progressPercentage}%
                                </Typography>
                              </Box>
                              <LinearProgress
                                variant="determinate"
                                value={job.progressPercentage}
                                color={failed ? 'error' : completed ? 'success' : 'primary'}
                                sx={{ height: 6, borderRadius: 3 }}
                              />
                              {failed && job.errorMessage && (
                                <Tooltip title={job.errorMessage}>
                                  <Typography variant="caption" color="error.main" fontWeight={500} sx={{ display: 'block', mt: 0.5, cursor: 'help' }} noWrap>
                                    Error: {job.errorMessage}
                                  </Typography>
                                </Tooltip>
                              )}
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <Box display="inline-flex" gap={1}>
                              {cancelable && (
                                <Tooltip title="Cancel background review job">
                                  <span>
                                    <IconButton
                                      color="error"
                                      size="small"
                                      disabled={actionLoading === job.id}
                                      onClick={() => handleCancel(job.id)}
                                      sx={{ border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 2 }}
                                    >
                                      <XCircle size={16} />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              )}

                              {failed && (
                                <Tooltip title="Retry scan job">
                                  <span>
                                    <IconButton
                                      color="primary"
                                      size="small"
                                      disabled={actionLoading === job.id}
                                      onClick={() => handleRetry(job.id)}
                                      sx={{ border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: 2 }}
                                    >
                                      <RefreshCw size={16} />
                                    </IconButton>
                                  </span>
                                </Tooltip>
                              )}

                              {/* Allow retry of email sending only if email failed but report generation succeeded */}
                              {completed && job.emailStatus === 'FAILED' && (
                                <Tooltip title="Retry email report delivery">
                                  <span>
                                    <Button
                                      variant="outlined"
                                      color="error"
                                      size="small"
                                      disabled={actionLoading === job.id}
                                      onClick={() => handleRetry(job.id)}
                                      startIcon={<RefreshCw size={12} />}
                                      sx={{ textTransform: 'none', py: 0.25, fontSize: '0.75rem', borderRadius: 2 }}
                                    >
                                      Retry Email
                                    </Button>
                                  </span>
                                </Tooltip>
                              )}

                              {completed && job.hasReport && (
                                <>
                                  <Button
                                    variant="contained"
                                    color="secondary"
                                    size="small"
                                    onClick={() => navigate(`/dashboard/analysis/${job.projectId}`)}
                                    endIcon={<ArrowRight size={14} />}
                                    sx={{ textTransform: 'none', py: 0.5, borderRadius: 2, fontSize: '0.8rem' }}
                                  >
                                    View Report
                                  </Button>
                                  <IconButton
                                    color="primary"
                                    size="small"
                                    onClick={() => handleDownload(job.id, job.projectName)}
                                    sx={{ border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: 2 }}
                                  >
                                    <Download size={15} />
                                  </IconButton>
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
            )}
          </CardContent>
        </Card>
      </Box>
    </DashboardLayout>
  );
};

export default ReviewQueue;
