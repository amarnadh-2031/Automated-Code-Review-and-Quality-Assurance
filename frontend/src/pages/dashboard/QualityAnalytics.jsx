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
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Activity,
  Layers,
  Clock,
  ShieldCheck,
  ShieldAlert,
  TrendingUp,
  Cpu,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';

const PIE_COLORS = ['#6366f1', '#a855f7', '#ec4899', '#3b82f6', '#10b981'];

const QualityAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/analysis/analytics');
      setData(res.data);
      setError(null);
    } catch (err) {
      console.error('Failed to load quality analytics', err);
      setError('Failed to fetch analytics data.');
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
            Compiling code quality analytics and technical debt metrics...
          </Typography>
        </Box>
      </DashboardLayout>
    );
  }

  const languageData = Object.entries(data?.languageDistribution || {}).map(([lang, count]) => ({
    name: lang,
    value: count,
  }));

  const matrixData = data?.projectMatrix || [];

  return (
    <DashboardLayout>
      <Box mb={4} display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom>
            Code Quality Analytics & Technical Debt
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Continuous engineering metrics: maintainability, technical debt backlog, cyclomatic complexity, and quality gates.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<RefreshCw size={18} />}
          onClick={fetchAnalytics}
          sx={{ borderRadius: 2 }}
        >
          Refresh Analytics
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Primary KPI Row */}
      <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={2.5} mb={4}>
        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary" fontWeight={600}>Estimated Tech Debt</Typography>
              <Clock color="#a855f7" size={20} />
            </Box>
            <Typography variant="h3" fontWeight={800} color="#a855f7" mt={1}>
              {data?.totalTechnicalDebtHours || 0} hrs
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Remediation time to resolve all findings
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary" fontWeight={600}>Quality Gate Pass Rate</Typography>
              <ShieldCheck color="#22c55e" size={20} />
            </Box>
            <Typography variant="h3" fontWeight={800} color="#22c55e" mt={1}>
              {data?.qualityGatesPassed + data?.qualityGatesFailed > 0
                ? Math.round((data.qualityGatesPassed / (data.qualityGatesPassed + data.qualityGatesFailed)) * 100)
                : 100}%
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {data?.qualityGatesPassed || 0} Passed / {data?.qualityGatesFailed || 0} Failed
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary" fontWeight={600}>Avg Maintainability</Typography>
              <Activity color="#3b82f6" size={20} />
            </Box>
            <Typography variant="h3" fontWeight={800} color="#3b82f6" mt={1}>
              {data?.averageMaintainability || 85}/100
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Class size, modularity & decoupling
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" color="text.secondary" fontWeight={600}>Avg Reliability Score</Typography>
              <Cpu color="#10b981" size={20} />
            </Box>
            <Typography variant="h3" fontWeight={800} color="#10b981" mt={1}>
              {data?.averageReliability || 85}/100
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Exception handling & resource closure
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Visual Analytics Charts */}
      <Box display="grid" gridTemplateColumns={{ xs: '1fr', lg: '2fr 1fr' }} gap={3} mb={4}>
        {/* Project Comparison Bar Chart */}
        <Card sx={{ borderRadius: 3, p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Multi-Project Quality Index Comparison
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Overall Score, Maintainability, Security & Reliability comparison across repositories
          </Typography>
          {matrixData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={matrixData}>
                <XAxis dataKey="projectName" stroke="#94a3b8" />
                <YAxis domain={[0, 100]} stroke="#94a3b8" />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderColor: '#334155',
                    borderRadius: 8,
                    color: '#fff',
                  }}
                />
                <Legend />
                <Bar dataKey="overallScore" fill="#6366f1" name="Overall" radius={[4, 4, 0, 0]} />
                <Bar dataKey="security" fill="#ef4444" name="Security" radius={[4, 4, 0, 0]} />
                <Bar dataKey="maintainability" fill="#3b82f6" name="Maintainability" radius={[4, 4, 0, 0]} />
                <Bar dataKey="reliability" fill="#10b981" name="Reliability" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Box py={8} textAlign="center">
              <Typography color="text.secondary">No project scans recorded yet.</Typography>
            </Box>
          )}
        </Card>

        {/* Programming Language Breakdown */}
        <Card sx={{ borderRadius: 3, p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Language Ecosystem Distribution
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Repositories by technology stack
          </Typography>
          {languageData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={languageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {languageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <Box py={8} textAlign="center">
              <Typography color="text.secondary">No language distributions available.</Typography>
            </Box>
          )}
        </Card>
      </Box>

      {/* Project Matrix Table */}
      <Card sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <Box p={2.5}>
          <Typography variant="h6" fontWeight={700}>
            Repository Health Scorecard
          </Typography>
        </Box>
        <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                <TableCell sx={{ fontWeight: 700 }}>Project Repository</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Quality Gate</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Overall Score</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Maintainability</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Security Score</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Reliability Score</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Complexity</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {matrixData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">No project scores available yet.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                matrixData.map((row, idx) => (
                  <TableRow key={idx} hover>
                    <TableCell sx={{ fontWeight: 700 }}>{row.projectName}</TableCell>
                    <TableCell>
                      <Chip
                        icon={row.qualityGate === 'PASSED' ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                        label={row.qualityGate || 'PENDING'}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: '0.7rem',
                          bgcolor: row.qualityGate === 'PASSED' ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)',
                          color: row.qualityGate === 'PASSED' ? '#22c55e' : '#ef4444',
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>{row.overallScore}/100</TableCell>
                    <TableCell>{row.maintainability}/100</TableCell>
                    <TableCell>{row.security}/100</TableCell>
                    <TableCell>{row.reliability}/100</TableCell>
                    <TableCell>{row.complexity}/100</TableCell>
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

export default QualityAnalytics;
