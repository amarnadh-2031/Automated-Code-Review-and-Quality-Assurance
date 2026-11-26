import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Tabs,
  Tab,
  Stack,
  Paper,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  CircularProgress,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  Download,
  AlertTriangle,
  Sparkles,
  ChevronDown,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Zap,
  MessageSquare,
  UserCheck,
  Send,
  HelpCircle,
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import CircularScore from '../../components/common/CircularScore';
import SeverityChip from '../../components/common/SeverityChip';
import api from '../../services/api';

const AnalysisReport = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [severityFilter, setSeverityFilter] = useState('ALL');

  // AI Modal
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  // Comments & Assignees
  const [commentsMap, setCommentsMap] = useState({});
  const [newComment, setNewComment] = useState('');
  const [commentingIssueId, setCommentingIssueId] = useState(null);
  const [developers, setDevelopers] = useState([]);

  useEffect(() => {
    fetchProjectAndAnalysis(true);
    fetchDevelopers();

    const interval = setInterval(() => {
      fetchProjectAndAnalysis(false);
    }, 4000);

    return () => clearInterval(interval);
  }, [id]);

  const fetchDevelopers = async () => {
    try {
      const res = await api.get('/admin/users');
      setDevelopers(res.data);
    } catch (err) {
      // Non-admin fallback
    }
  };

  const fetchProjectAndAnalysis = async (initial = false) => {
    if (initial) setLoading(true);
    try {
      const projRes = await api.get(`/projects/${id}`);
      setProject(projRes.data);

      if (projRes.data.status === 'COMPLETED') {
        const analysisRes = await api.get(`/analysis/project/${id}`);
        setAnalysis(analysisRes.data);
      }
    } catch (err) {
      console.error('Failed to load project details or analysis:', err);
    } finally {
      if (initial) setLoading(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!project?.id) return;
    setDownloading(true);

    try {
      const response = await api.get(`/reports/download/${project.id}`, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      const fileName = `CodePulse_Report_${(project.projectName || 'Project').replace(/\s+/g, '_')}.pdf`;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Failed to download PDF report:', err);
      alert('Failed to download PDF report. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const handleUpdateStatus = async (issueId, status) => {
    try {
      const res = await api.put(`/analysis/issues/${issueId}/status`, null, {
        params: { status },
      });
      setAnalysis((prev) => ({
        ...prev,
        issues: prev.issues.map((i) => (i.id === issueId ? res.data : i)),
      }));
    } catch (err) {
      alert('Failed to update status: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleAssignDeveloper = async (issueId, developerId) => {
    try {
      const res = await api.put(`/analysis/issues/${issueId}/assign`, null, {
        params: { developerId },
      });
      setAnalysis((prev) => ({
        ...prev,
        issues: prev.issues.map((i) => (i.id === issueId ? res.data : i)),
      }));
    } catch (err) {
      alert('Failed to assign developer: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleOpenAiModal = (issue) => {
    setSelectedIssue(issue);
    setAiQuestion('');
    setAiAnswer(null);
    setAiModalOpen(true);
  };

  const handleAskAi = async () => {
    if (!selectedIssue) return;
    try {
      setAiLoading(true);
      const res = await api.post(`/analysis/ai/ask/${selectedIssue.id}`, {
        question: aiQuestion,
      });
      setAiAnswer(res.data);
    } catch (err) {
      alert('AI query failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setAiLoading(false);
    }
  };

  const handleLoadComments = async (issueId) => {
    if (commentsMap[issueId]) return;
    try {
      const res = await api.get(`/analysis/issues/${issueId}/comments`);
      setCommentsMap((prev) => ({ ...prev, [issueId]: res.data }));
    } catch (err) {
      console.error('Failed to load comments', err);
    }
  };

  const handleAddComment = async (issueId) => {
    if (!newComment.trim()) return;
    try {
      const res = await api.post(`/analysis/issues/${issueId}/comments`, {
        comment: newComment.trim(),
      });
      setCommentsMap((prev) => ({
        ...prev,
        [issueId]: [...(prev[issueId] || []), res.data],
      }));
      setNewComment('');
      setCommentingIssueId(null);
    } catch (err) {
      alert('Failed to add comment: ' + (err.response?.data?.error || err.message));
    }
  };

  const getGrade = (score) => {
    if (score >= 90) return { letter: 'A+', color: '#10b981' };
    if (score >= 80) return { letter: 'A', color: '#3b82f6' };
    if (score >= 70) return { letter: 'B', color: '#6366f1' };
    if (score >= 60) return { letter: 'C', color: '#f59e0b' };
    return { letter: 'F', color: '#ef4444' };
  };

  if (loading && !project) {
    return (
      <DashboardLayout>
        <Box p={6} textAlign="center">
          <CircularProgress size={40} />
          <Typography variant="body1" color="text.secondary" mt={2}>
            Loading project quality audit...
          </Typography>
        </Box>
      </DashboardLayout>
    );
  }

  if (project?.status !== 'COMPLETED' && project?.status !== 'FAILED') {
    return (
      <DashboardLayout>
        <Card sx={{ maxWidth: 650, mx: 'auto', mt: 6, p: 4, textAlign: 'center', borderRadius: 3 }}>
          <Box display="inline-flex" p={2} bgcolor="rgba(99, 102, 241, 0.1)" borderRadius="50%" mb={2} color="#6366f1">
            <Zap size={32} />
          </Box>
          <Typography variant="h5" fontWeight={800} gutterBottom>
            Review In Progress: {project?.projectName}
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Static analysis workers are inspecting code files, parsing AST trees, and running security tests.
          </Typography>
          <LinearProgress sx={{ height: 6, borderRadius: 3, mb: 3 }} />
          <Button variant="outlined" onClick={() => navigate('/dashboard/queue')} sx={{ borderRadius: 2 }}>
            View Scan Queue Monitor
          </Button>
        </Card>
      </DashboardLayout>
    );
  }

  const grade = getGrade(analysis?.overallScore || 80);
  const gatePassed = analysis?.qualityGatePassed ?? (project?.qualityGateStatus === 'PASSED');

  const filteredIssues = analysis?.issues?.filter((issue) => {
    if (severityFilter === 'ALL') return true;
    return issue.severity === severityFilter;
  }) || [];

  return (
    <DashboardLayout>
      {/* Header Banner */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3} flexWrap="wrap" gap={2}>
        <Box display="flex" alignItems="center" gap={2}>
          <Button
            startIcon={<ArrowLeft size={18} />}
            onClick={() => navigate('/dashboard/projects')}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            All Projects
          </Button>
          <Box>
            <Box display="flex" alignItems="center" gap={1.5}>
              <Typography variant="h4" fontWeight={800} letterSpacing="-0.5px">
                {project?.projectName}
              </Typography>
              <Chip
                icon={gatePassed ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                label={gatePassed ? 'QUALITY GATE: PASSED' : 'QUALITY GATE: FAILED'}
                size="small"
                sx={{
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  bgcolor: gatePassed ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                  color: gatePassed ? '#22c55e' : '#ef4444',
                  border: '1px solid',
                  borderColor: gatePassed ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)',
                }}
              />
            </Box>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Stack: <strong>{project?.language}</strong> • Lines of Code: <strong>{analysis?.linesOfCode || 0}</strong> • Scanned Files: <strong>{analysis?.totalFiles || 1}</strong> • Est. Tech Debt: <strong>{Math.round((analysis?.technicalDebtMinutes || 0) / 60 * 10) / 10} hrs</strong>
            </Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          size="medium"
          onClick={handleDownloadPdf}
          disabled={downloading}
          startIcon={downloading ? <CircularProgress size={18} color="inherit" /> : <Download size={18} />}
          sx={{
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
            fontWeight: 700,
            borderRadius: 2,
          }}
        >
          {downloading ? 'Downloading...' : 'Download PDF Report'}
        </Button>
      </Box>

      {/* Quality Gate Explanation Banner */}
      {analysis?.qualityGateDetails && (
        <Alert
          severity={gatePassed ? 'success' : 'error'}
          sx={{ mb: 3, borderRadius: 2.5, border: '1px solid', borderColor: gatePassed ? '#22c55e' : '#ef4444' }}
        >
          <strong>Quality Gate Result:</strong> {analysis.qualityGateDetails}
        </Alert>
      )}

      {/* Grade & Score Summary Card */}
      <Card sx={{ p: 2, mb: 4, borderRadius: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} md={3} textAlign="center">
              <Box
                sx={{
                  display: 'inline-flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 125,
                  height: 125,
                  borderRadius: '50%',
                  bgcolor: `${grade.color}15`,
                  border: `3px solid ${grade.color}`,
                  boxShadow: `0 0 25px ${grade.color}25`,
                }}
              >
                <Typography variant="h2" fontWeight={800} sx={{ color: grade.color }}>
                  {grade.letter}
                </Typography>
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  Quality Grade
                </Typography>
              </Box>
            </Grid>

            {/* Quality Metrics Radial Meters Grid */}
            <Grid item xs={12} md={9}>
              <Grid container spacing={2}>
                <Grid item xs={4} sm={2}>
                  <CircularScore score={analysis?.maintainability || 0} size={70} label="Maintainability" />
                </Grid>
                <Grid item xs={4} sm={2}>
                  <CircularScore score={analysis?.security || 0} size={70} label="Security" />
                </Grid>
                <Grid item xs={4} sm={2}>
                  <CircularScore score={analysis?.reliability || 85} size={70} label="Reliability" />
                </Grid>
                <Grid item xs={4} sm={2}>
                  <CircularScore score={analysis?.performance || 0} size={70} label="Performance" />
                </Grid>
                <Grid item xs={4} sm={2}>
                  <CircularScore score={analysis?.readability || 0} size={70} label="Readability" />
                </Grid>
                <Grid item xs={4} sm={2}>
                  <CircularScore score={analysis?.complexity || 0} size={70} label="Complexity" />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* AI Recommendations Panel */}
      {analysis?.aiSuggestions && analysis.aiSuggestions.length > 0 && (
        <Card sx={{ p: 2, mb: 4, borderRadius: 3, border: '1px solid rgba(99, 102, 241, 0.25)', bgcolor: 'rgba(99, 102, 241, 0.03)' }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1.5} mb={2}>
              <Sparkles size={22} color="#6366f1" />
              <Typography variant="h6" fontWeight={800}>
                AI-Assisted Architectural Guidance
              </Typography>
            </Box>
            <Grid container spacing={2}>
              {analysis.aiSuggestions.map((suggestion, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Box p={2} bgcolor="background.paper" borderRadius={2.5} border="1px solid rgba(255, 255, 255, 0.06)">
                    <Typography variant="body2" color="text.primary" fontWeight={500}>
                      {suggestion}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Findings & Anti-Patterns Section */}
      <Card sx={{ p: 2, borderRadius: 3 }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={2}>
            <Box display="flex" alignItems="center" gap={1.5}>
              <AlertTriangle color="#ef4444" size={22} />
              <Typography variant="h6" fontWeight={800}>
                Findings & Remediation Tracking ({analysis?.issues?.length || 0})
              </Typography>
            </Box>

            <Tabs
              value={severityFilter}
              onChange={(e, val) => setSeverityFilter(val)}
              sx={{ minHeight: 36, '& .MuiTab-root': { minHeight: 36, py: 0.5, px: 2, fontWeight: 700 } }}
            >
              <Tab label={`ALL (${analysis?.issues?.length || 0})`} value="ALL" />
              <Tab label="CRITICAL" value="CRITICAL" />
              <Tab label="HIGH" value="HIGH" />
              <Tab label="MEDIUM" value="MEDIUM" />
              <Tab label="LOW" value="LOW" />
            </Tabs>
          </Box>

          <Divider sx={{ mb: 3, opacity: 0.1 }} />

          {filteredIssues.length > 0 ? (
            <Stack spacing={2}>
              {filteredIssues.map((issue) => (
                <Accordion
                  key={issue.id}
                  onChange={(e, expanded) => {
                    if (expanded) handleLoadComments(issue.id);
                  }}
                  sx={{ borderRadius: '12px !important', border: '1px solid rgba(148, 163, 184, 0.15)', '&:before': { display: 'none' } }}
                >
                  <AccordionSummary expandIcon={<ChevronDown size={18} />}>
                    <Box display="flex" alignItems="center" justifyContent="space-between" width="100%" pr={2} flexWrap="wrap" gap={1}>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <SeverityChip severity={issue.severity} />
                        <Typography variant="subtitle1" fontWeight={700}>
                          {issue.issueType}
                        </Typography>
                        {issue.cweId && (
                          <Chip label={issue.cweId} size="small" sx={{ fontFamily: 'monospace', fontSize: '0.68rem', height: 20 }} />
                        )}
                        <Chip
                          label={issue.status || 'OPEN'}
                          size="small"
                          color={
                            issue.status === 'RESOLVED' ? 'success' : issue.status === 'IN_PROGRESS' ? 'warning' : 'default'
                          }
                          sx={{ fontWeight: 700, fontSize: '0.68rem', height: 20 }}
                        />
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                        {issue.fileName} : Line {issue.lineNumber}
                      </Typography>
                    </Box>
                  </AccordionSummary>

                  <AccordionDetails sx={{ bgcolor: 'rgba(15, 23, 42, 0.02)', pt: 1, px: 3, pb: 3 }}>
                    <Box mt={1}>
                      <Typography variant="subtitle2" fontWeight={800} color="text.secondary" mb={0.5}>
                        Issue Description:
                      </Typography>
                      <Typography variant="body2" mb={2} color="text.primary">
                        {issue.description}
                      </Typography>

                      <Typography variant="subtitle2" fontWeight={800} color="text.secondary" mb={0.5}>
                        Recommended Solution:
                      </Typography>
                      <Typography variant="body2" color="success.main" fontWeight={700} mb={2}>
                        {issue.solution}
                      </Typography>

                      {issue.codeSnippet && (
                        <Box mt={2} mb={2}>
                          <Typography variant="subtitle2" fontWeight={800} color="text.secondary" mb={0.5}>
                            Offending Code Snippet:
                          </Typography>
                          <Paper
                            elevation={0}
                            sx={{
                              p: 2,
                              bgcolor: 'rgba(15, 23, 42, 0.06)',
                              border: '1px solid rgba(148, 163, 184, 0.15)',
                              borderRadius: 2.5,
                              overflowX: 'auto',
                            }}
                          >
                            <Typography
                              component="pre"
                              sx={{
                                fontFamily: 'monospace',
                                fontSize: '0.8rem',
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-all',
                              }}
                            >
                              {issue.codeSnippet}
                            </Typography>
                          </Paper>
                        </Box>
                      )}

                      {/* Remediation & Action Controls */}
                      <Box display="flex" flexWrap="wrap" gap={2} alignItems="center" mt={3} pt={2} borderTop="1px solid rgba(255,255,255,0.06)">
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                          <InputLabel>Status</InputLabel>
                          <Select
                            value={issue.status || 'OPEN'}
                            label="Status"
                            onChange={(e) => handleUpdateStatus(issue.id, e.target.value)}
                          >
                            <MenuItem value="OPEN">Open</MenuItem>
                            <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                            <MenuItem value="RESOLVED">Resolved</MenuItem>
                            <MenuItem value="ACCEPTED_RISK">Accepted Risk</MenuItem>
                          </Select>
                        </FormControl>

                        {developers.length > 0 && (
                          <FormControl size="small" sx={{ minWidth: 180 }}>
                            <InputLabel>Assign Developer</InputLabel>
                            <Select
                              value={issue.assignedToId || ''}
                              label="Assign Developer"
                              onChange={(e) => handleAssignDeveloper(issue.id, e.target.value)}
                            >
                              <MenuItem value="">Unassigned</MenuItem>
                              {developers.map((dev) => (
                                <MenuItem key={dev.id} value={dev.id}>
                                  {dev.name} ({dev.role})
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        )}

                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<Sparkles size={16} />}
                          onClick={() => handleOpenAiModal(issue)}
                          sx={{ borderRadius: 2, fontWeight: 700 }}
                        >
                          Ask AI Assistant
                        </Button>
                      </Box>

                      {/* Comments & Collaboration Trail */}
                      <Box mt={3} pt={2} borderTop="1px solid rgba(255,255,255,0.06)">
                        <Typography variant="subtitle2" fontWeight={700} mb={1.5} display="flex" alignItems="center" gap={1}>
                          <MessageSquare size={16} /> Remediation Notes & Comments ({(commentsMap[issue.id] || []).length})
                        </Typography>

                        <Box display="flex" flexDirection="column" gap={1} mb={2}>
                          {(commentsMap[issue.id] || []).map((c) => (
                            <Box key={c.id} p={1.5} bgcolor="background.default" borderRadius={2} border="1px solid rgba(255,255,255,0.05)">
                              <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                                <Typography variant="caption" fontWeight={700} color="primary">
                                  {c.userName || 'Developer'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {new Date(c.createdAt).toLocaleString()}
                                </Typography>
                              </Box>
                              <Typography variant="body2">{c.comment}</Typography>
                            </Box>
                          ))}
                        </Box>

                        <Box display="flex" gap={1}>
                          <TextField
                            size="small"
                            placeholder="Add remediation note or comment..."
                            value={commentingIssueId === issue.id ? newComment : ''}
                            onChange={(e) => {
                              setCommentingIssueId(issue.id);
                              setNewComment(e.target.value);
                            }}
                            fullWidth
                          />
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => handleAddComment(issue.id)}
                            disabled={!newComment.trim() || commentingIssueId !== issue.id}
                            sx={{ minWidth: 90 }}
                          >
                            Post
                          </Button>
                        </Box>
                      </Box>
                    </Box>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Stack>
          ) : (
            <Box textAlign="center" py={6}>
              <Typography variant="body1" color="text.secondary">
                No issues detected matching the selected severity level.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Interactive AI Finding Assistant Modal */}
      <Dialog open={aiModalOpen} onClose={() => setAiModalOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Sparkles color="#6366f1" size={20} />
          Intelligent AI Code Review Assistant
        </DialogTitle>
        <DialogContent dividers>
          {selectedIssue && (
            <Box mb={2}>
              <Typography variant="subtitle2" fontWeight={700}>
                Finding: {selectedIssue.issueType} ({selectedIssue.severity})
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block" mb={2}>
                {selectedIssue.fileName} (Line {selectedIssue.lineNumber})
              </Typography>

              <TextField
                label="Ask a specific question (e.g. How do I rewrite this using PreparedStatements?)"
                value={aiQuestion}
                onChange={(e) => setAiQuestion(e.target.value)}
                placeholder="How do I safely refactor this code?"
                fullWidth
                multiline
                rows={2}
                sx={{ mb: 2 }}
              />

              <Button
                variant="contained"
                onClick={handleAskAi}
                disabled={aiLoading}
                startIcon={aiLoading ? <CircularProgress size={16} color="inherit" /> : <Send size={16} />}
                sx={{
                  background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                  fontWeight: 700,
                  borderRadius: 2,
                }}
              >
                {aiLoading ? 'Analyzing Code Pattern...' : 'Get AI Explanation & Fix'}
              </Button>
            </Box>
          )}

          {aiAnswer && (
            <Paper elevation={0} sx={{ p: 2.5, bgcolor: '#090d16', borderRadius: 2, border: '1px solid rgba(255,255,255,0.08)' }}>
              <Box display="flex" justifyContent="space-between" mb={1}>
                <Chip label={aiAnswer.source || 'AI Assistant'} size="small" color="primary" sx={{ fontWeight: 700 }} />
              </Box>
              <Typography
                component="div"
                sx={{
                  fontFamily: 'sans-serif',
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                  color: '#e2e8f0',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {aiAnswer.explanation}
              </Typography>
            </Paper>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAiModalOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </DashboardLayout>
  );
};

export default AnalysisReport;
