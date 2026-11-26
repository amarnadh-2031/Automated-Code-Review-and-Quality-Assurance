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
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  Search,
  Plus,
  FileCode,
  ShieldCheck,
  ShieldAlert,
  ExternalLink,
  Trash2,
  RefreshCw,
  GitBranch,
  Layers,
  ArrowUpDown,
  Download,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';

const Projects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLanguage, setFilterLanguage] = useState('ALL');
  const [filterGate, setFilterGate] = useState('ALL');
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await api.get('/projects');
      setProjects(res.data);
      setError(null);
    } catch (err) {
      console.error('Failed to load projects', err);
      setError('Failed to fetch projects. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete project "${name}"? This will delete all associated scan findings.`)) {
      return;
    }
    try {
      setActionLoading(id);
      await api.delete(`/projects/${id}`);
      setProjects(projects.filter((p) => p.id !== id));
    } catch (err) {
      alert('Failed to delete project: ' + (err.response?.data?.error || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  const handleRescan = async (id) => {
    try {
      setActionLoading(id);
      await api.post(`/analysis/analyze/${id}`);
      fetchProjects();
    } catch (err) {
      alert('Rescan trigger failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setActionLoading(null);
    }
  };

  // Filtered projects
  const filteredProjects = projects.filter((p) => {
    const matchesSearch = p.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (p.language && p.language.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesLang = filterLanguage === 'ALL' || p.language === filterLanguage;
    const matchesGate = filterGate === 'ALL' || (p.qualityGateStatus || 'PENDING') === filterGate;
    return matchesSearch && matchesLang && matchesGate;
  });

  const languages = ['ALL', ...new Set(projects.map((p) => p.language).filter(Boolean))];

  const totalPassed = projects.filter((p) => (p.qualityGateStatus || '').toUpperCase() === 'PASSED').length;
  const totalFailed = projects.filter((p) => (p.qualityGateStatus || '').toUpperCase() === 'FAILED').length;
  const avgScore = projects.filter((p) => p.overallScore != null).length > 0
    ? Math.round(projects.filter((p) => p.overallScore != null).reduce((acc, p) => acc + p.overallScore, 0) / projects.filter((p) => p.overallScore != null).length)
    : 0;

  return (
    <DashboardLayout>
      <Box mb={4} display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Project Repository Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your source-code repositories, track automated quality gates, and view scan findings.
          </Typography>
        </Box>
        <Box display="flex" gap={1.5}>
          <Button
            variant="outlined"
            startIcon={<RefreshCw size={18} />}
            onClick={fetchProjects}
            sx={{ borderRadius: 2 }}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Plus size={18} />}
            onClick={() => navigate('/dashboard/upload')}
            sx={{
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              fontWeight: 700,
              borderRadius: 2,
              px: 3,
            }}
          >
            Upload Project
          </Button>
        </Box>
      </Box>

      {/* Summary KPI Cards */}
      <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={2.5} mb={4}>
        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>Total Repositories</Typography>
            <Typography variant="h4" fontWeight={800} mt={1}>{projects.length}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>Quality Gate: Passed</Typography>
            <Typography variant="h4" fontWeight={800} color="#22c55e" mt={1}>{totalPassed}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>Quality Gate: Failed</Typography>
            <Typography variant="h4" fontWeight={800} color="#ef4444" mt={1}>{totalFailed}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>Average Quality Score</Typography>
            <Typography variant="h4" fontWeight={800} color="#6366f1" mt={1}>{avgScore}/100</Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Filters and Search Bar */}
      <Card sx={{ mb: 3, borderRadius: 3, p: 2 }}>
        <Box display="flex" flexWrap="wrap" gap={2} alignItems="center">
          <TextField
            placeholder="Search projects by name, language..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            sx={{ flex: 1, minWidth: 260 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color="#94a3b8" />
                </InputAdornment>
              ),
            }}
          />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Language Stack</InputLabel>
            <Select
              value={filterLanguage}
              label="Language Stack"
              onChange={(e) => setFilterLanguage(e.target.value)}
            >
              {languages.map((lang) => (
                <MenuItem key={lang} value={lang}>
                  {lang === 'ALL' ? 'All Languages' : lang}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Quality Gate</InputLabel>
            <Select
              value={filterGate}
              label="Quality Gate"
              onChange={(e) => setFilterGate(e.target.value)}
            >
              <MenuItem value="ALL">All Statuses</MenuItem>
              <MenuItem value="PASSED">Passed</MenuItem>
              <MenuItem value="FAILED">Failed</MenuItem>
              <MenuItem value="PENDING">Pending</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Card>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Projects Table */}
      <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
        {loading ? (
          <Box p={6} textAlign="center">
            <CircularProgress size={36} />
            <Typography variant="body2" color="text.secondary" mt={2}>
              Loading project repositories...
            </Typography>
          </Box>
        ) : filteredProjects.length === 0 ? (
          <Box p={6} textAlign="center">
            <FileCode size={48} color="#94a3b8" style={{ marginBottom: 12, opacity: 0.6 }} />
            <Typography variant="h6" fontWeight={700}>
              No Projects Found
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              {searchTerm || filterLanguage !== 'ALL' || filterGate !== 'ALL'
                ? 'No projects matched the search criteria.'
                : 'Upload your first ZIP archive to begin automated code review.'}
            </Typography>
            <Button
              variant="contained"
              startIcon={<Plus size={18} />}
              onClick={() => navigate('/dashboard/upload')}
              sx={{ borderRadius: 2 }}
            >
              Upload Project
            </Button>
          </Box>
        ) : (
          <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                  <TableCell sx={{ fontWeight: 700 }}>Project Details</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Language & Version</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Upload Date</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Quality Score</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Quality Gate</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProjects.map((project) => (
                  <TableRow key={project.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Box
                          sx={{
                            width: 38,
                            height: 38,
                            borderRadius: 2,
                            bgcolor: 'rgba(99, 102, 241, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#6366f1',
                          }}
                        >
                          <FileCode size={20} />
                        </Box>
                        <Box>
                          <Typography
                            variant="subtitle2"
                            fontWeight={700}
                            sx={{ cursor: 'pointer', '&:hover': { color: '#6366f1' } }}
                            onClick={() => navigate(`/dashboard/analysis/${project.id}`)}
                          >
                            {project.projectName}
                          </Typography>
                          {project.gitUrl && (
                            <Typography variant="caption" color="text.secondary" display="flex" alignItems="center" gap={0.5}>
                              <GitBranch size={12} /> {project.branch || 'main'}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600}>
                        {project.language}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {project.version || 'v1.0.0'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="text.secondary">
                        {project.uploadDate ? new Date(project.uploadDate).toLocaleDateString() : 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {project.overallScore != null ? (
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography
                            variant="subtitle2"
                            fontWeight={800}
                            color={
                              project.overallScore >= 80 ? '#22c55e' : project.overallScore >= 60 ? '#f59e0b' : '#ef4444'
                            }
                          >
                            {project.overallScore}/100
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="caption" color="text.secondary">Pending Scan</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={
                          project.qualityGateStatus === 'PASSED' ? (
                            <ShieldCheck size={14} />
                          ) : (
                            <ShieldAlert size={14} />
                          )
                        }
                        label={project.qualityGateStatus || 'PENDING'}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          bgcolor:
                            project.qualityGateStatus === 'PASSED'
                              ? 'rgba(34, 197, 94, 0.15)'
                              : project.qualityGateStatus === 'FAILED'
                              ? 'rgba(239, 68, 68, 0.15)'
                              : 'rgba(245, 158, 11, 0.15)',
                          color:
                            project.qualityGateStatus === 'PASSED'
                              ? '#22c55e'
                              : project.qualityGateStatus === 'FAILED'
                              ? '#ef4444'
                              : '#f59e0b',
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={project.status}
                        size="small"
                        variant="outlined"
                        color={project.status === 'COMPLETED' ? 'success' : project.status === 'FAILED' ? 'error' : 'warning'}
                        sx={{ fontWeight: 600, fontSize: '0.7rem' }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Box display="flex" justifyContent="flex-end" gap={0.5}>
                        <Tooltip title="View Findings & Code Review">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => navigate(`/dashboard/analysis/${project.id}`)}
                          >
                            <ExternalLink size={18} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Trigger Re-Scan">
                          <IconButton
                            size="small"
                            color="info"
                            disabled={actionLoading === project.id}
                            onClick={() => handleRescan(project.id)}
                          >
                            <RefreshCw size={18} className={actionLoading === project.id ? 'animate-spin' : ''} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Project">
                          <IconButton
                            size="small"
                            color="error"
                            disabled={actionLoading === project.id}
                            onClick={() => handleDelete(project.id, project.projectName)}
                          >
                            <Trash2 size={18} />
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
      </Card>
    </DashboardLayout>
  );
};

export default Projects;
