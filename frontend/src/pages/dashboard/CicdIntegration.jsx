import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Chip,
  Tabs,
  Tab,
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  GitBranch,
  Terminal,
  Copy,
  Check,
  Download,
  ExternalLink,
  ShieldCheck,
  Zap,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api, { SERVER_BASE_URL } from '../../services/api';

const CicdIntegration = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [copied, setCopied] = useState('');
  const [ghWorkflow, setGhWorkflow] = useState('');
  const [jenkinsfile, setJenkinsfile] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const serverBaseUrl = SERVER_BASE_URL;

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const [ghRes, jRes] = await Promise.all([
        api.get('/cicd/templates/github-actions'),
        api.get('/cicd/templates/jenkinsfile', { params: { serverUrl: serverBaseUrl } }),
      ]);
      setGhWorkflow(ghRes.data.content);
      setJenkinsfile(jRes.data.content);
    } catch (err) {
      console.error('Failed to load CI templates', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2500);
  };

  const curlExample = `curl -s -X POST "${serverBaseUrl}/api/cicd/scan-trigger" \\
  -F "file=@my-project.zip" \\
  -F "projectName=PaymentService" \\
  -F "branch=main"`;

  const webhookUrl = `${serverBaseUrl}/api/cicd/webhook/{projectId}`;

  return (
    <DashboardLayout>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={800} gutterBottom>
          Git & DevSecOps CI/CD Integration
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Automate security and quality audits in your continuous delivery pipelines (GitHub Actions, GitLab CI, Jenkins, Bitbucket).
        </Typography>
      </Box>

      {/* Integration Summary Grid */}
      <Box display="grid" gridTemplateColumns={{ xs: '1fr', md: 'repeat(3, 1fr)' }} gap={2.5} mb={4}>
        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1.5} mb={1}>
              <Zap color="#6366f1" size={22} />
              <Typography variant="h6" fontWeight={700}>Webhook Scans</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Automatically trigger reviews on every `git push` or pull request event.
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1.5} mb={1}>
              <ShieldCheck color="#22c55e" size={22} />
              <Typography variant="h6" fontWeight={700}>Quality Gate Enforcement</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Return Exit Code 0 (Pass) or Exit Code 1 (Fail) to block builds with critical findings.
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1.5} mb={1}>
              <Terminal color="#a855f7" size={22} />
              <Typography variant="h6" fontWeight={700}>REST & CLI API</Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Seamless multipart/form-data upload via curl or standard build runners.
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Webhook Endpoint Info Card */}
      <Card sx={{ borderRadius: 3, p: 3, mb: 4 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Webhook Configuration URL
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Add this webhook to your GitHub/GitLab repository settings under <em>Settings &gt; Webhooks</em>:
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            bgcolor: 'background.default',
            p: 1.5,
            borderRadius: 2,
            border: '1px solid rgba(255,255,255,0.1)',
            gap: 1.5,
          }}
        >
          <Typography variant="body2" sx={{ fontFamily: 'monospace', flex: 1, color: '#38bdf8' }}>
            {webhookUrl}
          </Typography>
          <Button
            size="small"
            variant="outlined"
            startIcon={copied === 'webhook' ? <Check size={14} /> : <Copy size={14} />}
            onClick={() => handleCopy(webhookUrl, 'webhook')}
          >
            {copied === 'webhook' ? 'Copied' : 'Copy URL'}
          </Button>
        </Box>
      </Card>

      {/* Pipeline Tabs */}
      <Card sx={{ borderRadius: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tabs value={tabIndex} onChange={(e, val) => setTabIndex(val)}>
            <Tab label="GitHub Actions Workflow" sx={{ fontWeight: 700 }} />
            <Tab label="Jenkinsfile Pipeline" sx={{ fontWeight: 700 }} />
            <Tab label="CLI / cURL Direct Trigger" sx={{ fontWeight: 700 }} />
          </Tabs>
        </Box>

        <Box p={3}>
          {tabIndex === 0 && (
            <Box>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="subtitle1" fontWeight={700}>
                  .github/workflows/codepulse.yml
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={copied === 'gh' ? <Check size={16} /> : <Copy size={16} />}
                  onClick={() => handleCopy(ghWorkflow, 'gh')}
                >
                  {copied === 'gh' ? 'Copied' : 'Copy YAML'}
                </Button>
              </Box>
              <Paper
                elevation={0}
                sx={{
                  bgcolor: '#090d16',
                  p: 2.5,
                  borderRadius: 2,
                  fontFamily: 'monospace',
                  fontSize: '0.85rem',
                  overflowX: 'auto',
                  border: '1px solid rgba(255,255,255,0.08)',
                  whiteSpace: 'pre',
                  color: '#e2e8f0',
                }}
              >
                {ghWorkflow}
              </Paper>
            </Box>
          )}

          {tabIndex === 1 && (
            <Box>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Jenkinsfile Declarative Pipeline
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={copied === 'jenkins' ? <Check size={16} /> : <Copy size={16} />}
                  onClick={() => handleCopy(jenkinsfile, 'jenkins')}
                >
                  {copied === 'jenkins' ? 'Copied' : 'Copy Jenkinsfile'}
                </Button>
              </Box>
              <Paper
                elevation={0}
                sx={{
                  bgcolor: '#090d16',
                  p: 2.5,
                  borderRadius: 2,
                  fontFamily: 'monospace',
                  fontSize: '0.85rem',
                  overflowX: 'auto',
                  border: '1px solid rgba(255,255,255,0.08)',
                  whiteSpace: 'pre',
                  color: '#e2e8f0',
                }}
              >
                {jenkinsfile}
              </Paper>
            </Box>
          )}

          {tabIndex === 2 && (
            <Box>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Automated cURL Command
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={copied === 'curl' ? <Check size={16} /> : <Copy size={16} />}
                  onClick={() => handleCopy(curlExample, 'curl')}
                >
                  {copied === 'curl' ? 'Copied' : 'Copy Command'}
                </Button>
              </Box>
              <Paper
                elevation={0}
                sx={{
                  bgcolor: '#090d16',
                  p: 2.5,
                  borderRadius: 2,
                  fontFamily: 'monospace',
                  fontSize: '0.85rem',
                  overflowX: 'auto',
                  border: '1px solid rgba(255,255,255,0.08)',
                  whiteSpace: 'pre',
                  color: '#38bdf8',
                }}
              >
                {curlExample}
              </Paper>
              <Typography variant="body2" color="text.secondary" mt={2}>
                The scan trigger returns a JSON document containing <code>qualityScore</code>, <code>qualityGateStatus</code> ("PASSED" or "FAILED"), and an <code>exitCode</code> (0 for pass, 1 for fail).
              </Typography>
            </Box>
          )}
        </Box>
      </Card>
    </DashboardLayout>
  );
};

export default CicdIntegration;
