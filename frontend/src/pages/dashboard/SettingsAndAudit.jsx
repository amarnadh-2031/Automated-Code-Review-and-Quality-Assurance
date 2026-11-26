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
  TextField,
  Chip,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  Divider,
} from '@mui/material';
import {
  Settings,
  ShieldCheck,
  Activity,
  History,
  Save,
  CheckCircle2,
  Server,
  Cpu,
  HardDrive,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';

const SettingsAndAudit = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [qualityGate, setQualityGate] = useState({
    name: 'Standard Enterprise Gate',
    description: 'Default production quality gate: 0 Critical findings, max 2 High severity findings.',
    maxCriticalIssues: 0,
    maxHighIssues: 2,
    minOverallScore: 75,
    minSecurityScore: 80,
    minMaintainabilityScore: 75,
    maxTechDebtHours: 8,
    isDefault: true,
  });
  const [systemHealth, setSystemHealth] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [gatesRes, healthRes, logsRes] = await Promise.allSettled([
        api.get('/quality-gates'),
        api.get('/admin/system-health'),
        api.get('/admin/audit-logs'),
      ]);

      if (gatesRes.status === 'fulfilled' && gatesRes.value.data.length > 0) {
        setQualityGate(gatesRes.value.data[0]);
      }
      if (healthRes.status === 'fulfilled') {
        setSystemHealth(healthRes.value.data);
      }
      if (logsRes.status === 'fulfilled') {
        setAuditLogs(logsRes.value.data);
      }
    } catch (err) {
      console.error('Failed to load settings data', err);
      setError('Failed to fetch settings telemetry.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveQualityGate = async (e) => {
    e.preventDefault();
    try {
      setSaveSuccess(false);
      const res = await api.post('/quality-gates', qualityGate);
      setQualityGate(res.data);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert('Failed to save quality gate: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <DashboardLayout>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={800} gutterBottom>
          System Settings & Audit Logs
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Configure automated Quality Gate thresholds, view system health telemetry, and review security audit logs.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Card sx={{ borderRadius: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tabs value={tabIndex} onChange={(e, val) => setTabIndex(val)}>
            <Tab icon={<ShieldCheck size={18} />} iconPosition="start" label="Quality Gate Rules" sx={{ fontWeight: 700 }} />
            <Tab icon={<Server size={18} />} iconPosition="start" label="System Health Telemetry" sx={{ fontWeight: 700 }} />
            <Tab icon={<History size={18} />} iconPosition="start" label="Security Audit Trail" sx={{ fontWeight: 700 }} />
          </Tabs>
        </Box>

        <Box p={3}>
          {tabIndex === 0 && (
            <Box component="form" onSubmit={handleSaveQualityGate} maxWidth={650}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Configurable Quality Gate Thresholds
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Set policies that projects must satisfy in order to pass automated CI/CD and deployment checks.
              </Typography>

              {saveSuccess && (
                <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
                  Quality gate thresholds updated successfully!
                </Alert>
              )}

              <Box display="flex" flexDirection="column" gap={2.5}>
                <TextField
                  label="Policy Name"
                  value={qualityGate.name || ''}
                  onChange={(e) => setQualityGate({ ...qualityGate, name: e.target.value })}
                  fullWidth
                />
                <TextField
                  label="Policy Description"
                  value={qualityGate.description || ''}
                  onChange={(e) => setQualityGate({ ...qualityGate, description: e.target.value })}
                  multiline
                  rows={2}
                  fullWidth
                />
                <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
                  <TextField
                    label="Max Permitted Critical Findings"
                    type="number"
                    value={qualityGate.maxCriticalIssues}
                    onChange={(e) => setQualityGate({ ...qualityGate, maxCriticalIssues: parseInt(e.target.value, 10) || 0 })}
                  />
                  <TextField
                    label="Max Permitted High Findings"
                    type="number"
                    value={qualityGate.maxHighIssues}
                    onChange={(e) => setQualityGate({ ...qualityGate, maxHighIssues: parseInt(e.target.value, 10) || 0 })}
                  />
                  <TextField
                    label="Min Overall Quality Score (/100)"
                    type="number"
                    value={qualityGate.minOverallScore}
                    onChange={(e) => setQualityGate({ ...qualityGate, minOverallScore: parseInt(e.target.value, 10) || 0 })}
                  />
                  <TextField
                    label="Min Security Score (/100)"
                    type="number"
                    value={qualityGate.minSecurityScore}
                    onChange={(e) => setQualityGate({ ...qualityGate, minSecurityScore: parseInt(e.target.value, 10) || 0 })}
                  />
                  <TextField
                    label="Min Maintainability Score (/100)"
                    type="number"
                    value={qualityGate.minMaintainabilityScore}
                    onChange={(e) => setQualityGate({ ...qualityGate, minMaintainabilityScore: parseInt(e.target.value, 10) || 0 })}
                  />
                  <TextField
                    label="Max Technical Debt (Hours)"
                    type="number"
                    value={qualityGate.maxTechDebtHours}
                    onChange={(e) => setQualityGate({ ...qualityGate, maxTechDebtHours: parseInt(e.target.value, 10) || 0 })}
                  />
                </Box>

                <Box mt={2}>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<Save size={18} />}
                    sx={{
                      background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                      fontWeight: 700,
                      borderRadius: 2,
                      px: 3,
                    }}
                  >
                    Save Quality Gate Rules
                  </Button>
                </Box>
              </Box>
            </Box>
          )}

          {tabIndex === 1 && (
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Backend Server & Analysis Engine Health
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Real-time runtime diagnostics for Java Spring Boot and asynchronous thread workers.
              </Typography>

              <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={2.5} mb={3}>
                <Card sx={{ borderRadius: 2.5, bgcolor: 'background.default' }}>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">Engine Status</Typography>
                    <Box display="flex" alignItems="center" gap={1} mt={1}>
                      <CheckCircle2 color="#22c55e" size={20} />
                      <Typography variant="h6" fontWeight={700} color="#22c55e">ONLINE / READY</Typography>
                    </Box>
                  </CardContent>
                </Card>

                <Card sx={{ borderRadius: 2.5, bgcolor: 'background.default' }}>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">JVM Runtime</Typography>
                    <Typography variant="h6" fontWeight={700} mt={1}>
                      Java {systemHealth?.jvmVersion || '25 (JDK 25)'}
                    </Typography>
                  </CardContent>
                </Card>

                <Card sx={{ borderRadius: 2.5, bgcolor: 'background.default' }}>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">CPU Cores Available</Typography>
                    <Typography variant="h6" fontWeight={700} mt={1}>
                      {systemHealth?.availableProcessors || 8} Logical Cores
                    </Typography>
                  </CardContent>
                </Card>

                <Card sx={{ borderRadius: 2.5, bgcolor: 'background.default' }}>
                  <CardContent>
                    <Typography variant="body2" color="text.secondary">Memory Usage (MB)</Typography>
                    <Typography variant="h6" fontWeight={700} mt={1}>
                      {systemHealth?.usedMemoryMB || 128} MB / {systemHealth?.maxMemoryMB || 2048} MB
                    </Typography>
                  </CardContent>
                </Card>
              </Box>

              <Box mt={3}>
                <Typography variant="subtitle1" fontWeight={700} mb={1}>
                  Configured Analyzer Adapters
                </Typography>
                <Box display="flex" flexWrap="wrap" gap={1.5}>
                  <Chip label="JavaParser AST Parser: Active" color="success" size="small" />
                  <Chip label="Security OWASP Pattern Engine: Active" color="success" size="small" />
                  <Chip label="Clean Code Anti-Pattern Engine: Active" color="success" size="small" />
                  <Chip label="SpotBugs & PMD Ruleset Adapter: Active" color="primary" size="small" />
                  <Chip label="ESLint & TS Static Engine: Active" color="primary" size="small" />
                  <Chip label="Google Gemini 1.5 Flash AI Layer: Configurable" color="secondary" size="small" />
                </Box>
              </Box>
            </Box>
          )}

          {tabIndex === 2 && (
            <Box>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Security & Action Audit Trail
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={3}>
                Immutable record of uploads, cancellations, quality gate evaluations, and developer actions.
              </Typography>

              <TableContainer component={Paper} elevation={0} sx={{ bgcolor: 'transparent' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                      <TableCell sx={{ fontWeight: 700 }}>Action</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Triggered By</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Details</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Timestamp</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {auditLogs.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                          <Typography color="text.secondary">No audit logs recorded yet.</Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      auditLogs.map((log) => (
                        <TableRow key={log.id} hover>
                          <TableCell>
                            <Chip
                              label={log.action}
                              size="small"
                              sx={{ fontWeight: 700, fontSize: '0.72rem' }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            {log.user ? log.user.name : 'System / Webhook'}
                          </TableCell>
                          <TableCell sx={{ maxWidth: 350 }}>
                            <Typography variant="body2" color="text.secondary">
                              {log.details}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Typography variant="caption" color="text.secondary">
                              {new Date(log.timestamp).toLocaleString()}
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </Box>
      </Card>
    </DashboardLayout>
  );
};

export default SettingsAndAudit;
