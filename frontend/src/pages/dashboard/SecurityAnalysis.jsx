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
  ShieldAlert,
  ShieldCheck,
  Lock,
  Key,
  AlertTriangle,
  Bug,
  Search,
  ExternalLink,
  RefreshCw,
  Code2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import SeverityChip from '../../components/common/SeverityChip';
import api from '../../services/api';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#3b82f6'];

const SecurityAnalysis = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const fetchSecurityData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/analysis/security');
      setData(res.data);
      setError(null);
    } catch (err) {
      console.error('Failed to load security analysis', err);
      setError('Failed to fetch security analysis data.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Box p={6} textAlign="center">
          <CircularProgress size={40} />
          <Typography variant="body1" color="text.secondary" mt={2}>
            Loading security vulnerability telemetry...
          </Typography>
        </Box>
      </DashboardLayout>
    );
  }

  const issues = data?.securityIssues || [];
  const filteredIssues = issues.filter((i) => {
    const matchesSearch =
      i.issueType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (i.fileName && i.fileName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (i.cweId && i.cweId.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSeverity = severityFilter === 'ALL' || i.severity === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  const severityPieData = [
    { name: 'Critical', value: data?.critical || 0, color: '#ef4444' },
    { name: 'High', value: data?.high || 0, color: '#f97316' },
    { name: 'Medium', value: data?.medium || 0, color: '#eab308' },
    { name: 'Low', value: data?.low || 0, color: '#3b82f6' },
  ].filter((d) => d.value > 0);

  const owaspData = Object.entries(data?.owaspBreakdown || {}).map(([cwe, count]) => ({
    cwe,
    count,
  }));

  return (
    <DashboardLayout>
      <Box mb={4} display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Application Security Hub & OWASP Audit
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Continuous vulnerability inspection: hardcoded credentials, SQL injection, XSS vectors, and unsafe deserialization.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshCw size={18} />}
          onClick={fetchSecurityData}
          sx={{ borderRadius: 2 }}
        >
          Refresh Security Scan
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Security Threat Metric Cards */}
      <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={2.5} mb={4}>
        <Card sx={{ borderRadius: 3, border: '1px solid rgba(239, 68, 68, 0.2)', bgcolor: 'rgba(239, 68, 68, 0.03)' }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="error" fontWeight={700}>Critical Vulnerabilities</Typography>
              <ShieldAlert color="#ef4444" size={20} />
            </Box>
            <Typography variant="h3" fontWeight={800} color="#ef4444" mt={1}>
              {data?.critical || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Requires immediate patch before production
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, border: '1px solid rgba(249, 115, 22, 0.2)', bgcolor: 'rgba(249, 115, 22, 0.03)' }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="#f97316" fontWeight={700}>High Severity Threats</Typography>
              <AlertTriangle color="#f97316" size={20} />
            </Box>
            <Typography variant="h3" fontWeight={800} color="#f97316" mt={1}>
              {data?.high || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              XSS, weak cryptography, or open endpoints
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, border: '1px solid rgba(234, 179, 8, 0.2)', bgcolor: 'rgba(234, 179, 8, 0.03)' }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="#eab308" fontWeight={700}>Medium Exposure</Typography>
              <Lock color="#eab308" size={20} />
            </Box>
            <Typography variant="h3" fontWeight={800} color="#eab308" mt={1}>
              {data?.medium || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Permissive CORS or missing headers
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, border: '1px solid rgba(99, 102, 241, 0.2)', bgcolor: 'rgba(99, 102, 241, 0.03)' }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="#6366f1" fontWeight={700}>Total Security Findings</Typography>
              <ShieldCheck color="#6366f1" size={20} />
            </Box>
            <Typography variant="h3" fontWeight={800} color="#6366f1" mt={1}>
              {data?.totalSecurityIssues || 0}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Audited across all registered repositories
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Visual Charts: OWASP Breakdown & Severity Distribution */}
      <Box display="grid" gridTemplateColumns={{ xs: '1fr', lg: '2fr 1fr' }} gap={3} mb={4}>
        <Card sx={{ borderRadius: 3, p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            CWE / OWASP Vulnerability Taxonomy Breakdown
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Frequency of detected security anti-pattern classifications
          </Typography>
          {owaspData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={owaspData}>
                <XAxis dataKey="cwe" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderColor: '#334155',
                    borderRadius: 8,
                    color: '#fff',
                  }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Box py={8} textAlign="center">
              <Typography color="text.secondary">No CWE findings detected.</Typography>
            </Box>
          )}
        </Card>

        <Card sx={{ borderRadius: 3, p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Severity Proportions
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Vulnerability risk distribution
          </Typography>
          {severityPieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={severityPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {severityPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <Box py={8} textAlign="center">
              <Typography color="text.secondary">No security threats detected.</Typography>
            </Box>
          )}
        </Card>
      </Box>

      {/* Filter and Security Findings Table */}
      <Card sx={{ borderRadius: 3, p: 2, mb: 3 }}>
        <Box display="flex" flexWrap="wrap" gap={2} alignItems="center">
          <TextField
            placeholder="Search vulnerabilities by type, file, CWE ID..."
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
            <InputLabel>Severity</InputLabel>
            <Select
              value={severityFilter}
              label="Severity"
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <MenuItem value="ALL">All Severities</MenuItem>
              <MenuItem value="CRITICAL">Critical</MenuItem>
              <MenuItem value="HIGH">High</MenuItem>
              <MenuItem value="MEDIUM">Medium</MenuItem>
              <MenuItem value="LOW">Low</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Card>

      <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                <TableCell sx={{ fontWeight: 700 }}>Vulnerability Type</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Severity</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>CWE ID</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Source File & Line</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Remediation Guidance</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredIssues.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <ShieldCheck size={40} color="#22c55e" style={{ marginBottom: 8 }} />
                    <Typography variant="subtitle1" fontWeight={700}>
                      No Security Vulnerabilities Found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      All scanned source code adheres to configured security policies.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredIssues.map((issue) => (
                  <TableRow key={issue.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {issue.issueType}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" display="block">
                        {issue.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <SeverityChip severity={issue.severity} />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={issue.cweId || 'CWE-Unknown'}
                        size="small"
                        sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.7rem' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={600} sx={{ fontFamily: 'monospace' }}>
                        {issue.fileName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Line {issue.lineNumber}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ maxWidth: 320 }}>
                      <Typography variant="body2" color="text.secondary">
                        {issue.solution}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      {(issue.projectId || issue.analysisId) && (
                        <Tooltip title="View in Analysis Report">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => navigate(`/dashboard/analysis/${issue.projectId || issue.analysisId}`)}
                          >
                            <ExternalLink size={18} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </DashboardLayout>
  );
};

export default SecurityAnalysis;
