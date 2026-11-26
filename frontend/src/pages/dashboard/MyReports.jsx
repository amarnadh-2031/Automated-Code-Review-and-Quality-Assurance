import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Chip,
  IconButton,
  Alert,
  Tooltip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
} from '@mui/material';
import {
  FileText,
  Download,
  Mail,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';

const MyReports = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [emailRetryLoading, setEmailRetryLoading] = useState(null);

  const fetchReports = async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const response = await api.get('/analysis/queue/reports');
      setReports(response.data);
      setError('');
    } catch (err) {
      console.error('Failed to fetch reports', err);
      setError('Could not retrieve reports history. Please verify your connection.');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports(true);
  }, []);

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
      alert('Failed to download report PDF. Ensure the file exists on the server.');
    }
  };

  const handleRetryEmail = async (jobId) => {
    setEmailRetryLoading(jobId);
    try {
      await api.post(`/analysis/queue/retry/${jobId}`);
      // Refresh reports status
      await fetchReports(false);
    } catch (err) {
      alert('Failed to retry email delivery: ' + (err.response?.data?.message || err.message));
    } finally {
      setEmailRetryLoading(null);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 85) return 'success.main';
    if (score >= 70) return 'warning.main';
    return 'error.main';
  };

  const getScoreBgColor = (score) => {
    if (score >= 85) return 'rgba(16, 185, 129, 0.1)';
    if (score >= 70) return 'rgba(245, 158, 11, 0.1)';
    return 'rgba(239, 68, 68, 0.1)';
  };

  const getEmailBadge = (job) => {
    if (job.emailStatus === 'SENT') {
      return (
        <Chip
          icon={<CheckCircle size={12} />}
          label="Email Sent"
          color="success"
          variant="outlined"
          size="small"
          sx={{ fontWeight: 700, borderRadius: 2 }}
        />
      );
    }
    if (job.emailStatus === 'FAILED') {
      return (
        <Box display="inline-flex" alignItems="center" gap={1}>
          <Chip
            icon={<AlertTriangle size={12} />}
            label="Email Failed"
            color="error"
            variant="outlined"
            size="small"
            sx={{ fontWeight: 700, borderRadius: 2 }}
          />
          <Button
            size="small"
            variant="text"
            color="primary"
            disabled={emailRetryLoading === job.id}
            onClick={() => handleRetryEmail(job.id)}
            sx={{
              p: 0,
              minWidth: 'auto',
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.75rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            {emailRetryLoading === job.id ? (
              <CircularProgress size={12} />
            ) : (
              <>
                <RefreshCw size={12} /> Retry
              </>
            )}
          </Button>
        </Box>
      );
    }
    return (
      <Chip
        icon={<Mail size={12} />}
        label={job.emailStatus || 'Pending'}
        variant="outlined"
        size="small"
        sx={{ fontWeight: 700, borderRadius: 2 }}
      />
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <DashboardLayout>
      <Box pt={2}>
        <Box mb={4} display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="h4" fontWeight={800}>
              My Reports
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Access and download full automated review logs, quality metrics, and PDFs generated for your projects.
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={() => navigate('/dashboard/upload')}
            sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
          >
            New Review Scan
          </Button>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }}>
            {error}
          </Alert>
        )}

        <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}>
          <CardContent sx={{ p: 0 }}>
            {loading ? (
              <Box p={6} textAlign="center">
                <CircularProgress size={36} sx={{ mb: 2 }} />
                <Typography color="text.secondary">Loading scan reports history...</Typography>
              </Box>
            ) : reports.length === 0 ? (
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
                  <FileText size={32} />
                </Box>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                  No reports available
                </Typography>
                <Typography variant="body2" color="text.secondary" maxWidth={400} mx="auto" mb={3}>
                  Reports are automatically compiled once a project review completes. Start by uploading a source file.
                </Typography>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/dashboard/upload')}
                  sx={{ borderRadius: 2.5 }}
                >
                  Upload a ZIP
                </Button>
              </Box>
            ) : (
              <TableContainer component={Paper} elevation={0}>
                <Table>
                  <TableHead sx={{ bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.01)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Project Name</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Stack</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Completion Date</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} align="center">Quality Score</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Notification & Delivery</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow key={report.id} hover>
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight={700}>
                            {report.projectName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                            File: {report.fileName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={report.technology}
                            size="small"
                            variant="outlined"
                            sx={{ fontWeight: 600, borderRadius: 1.5 }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(report.completedAt)}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Box
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: 48,
                              height: 48,
                              borderRadius: '50%',
                              bgcolor: getScoreBgColor(report.overallScore),
                              border: `2px solid ${getScoreColor(report.overallScore)}`,
                            }}
                          >
                            <Typography
                              variant="subtitle2"
                              fontWeight={800}
                              sx={{ color: getScoreColor(report.overallScore) }}
                            >
                              {report.overallScore}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {getEmailBadge(report)}
                        </TableCell>
                        <TableCell align="right">
                          <Box display="inline-flex" gap={1}>
                            <Button
                              variant="contained"
                              color="secondary"
                              size="small"
                              onClick={() => navigate(`/dashboard/analysis/${report.projectId}`)}
                              endIcon={<ArrowRight size={14} />}
                              sx={{ textTransform: 'none', py: 0.5, borderRadius: 2, fontSize: '0.8rem' }}
                            >
                              View Report
                            </Button>
                            <Tooltip title="Download PDF Report">
                              <IconButton
                                color="primary"
                                size="small"
                                onClick={() => handleDownload(report.id, report.projectName)}
                                sx={{ border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: 2 }}
                              >
                                <Download size={15} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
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

export default MyReports;
