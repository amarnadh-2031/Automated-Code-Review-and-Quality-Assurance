import React, { useState, useRef } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  FormControl,
  Select,
  MenuItem,
  LinearProgress,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
} from '@mui/material';
import {
  UploadCloud,
  FileCode,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Trash2,
  Plus,
  Play,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../services/api';

const ProjectUpload = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [queue, setQueue] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [globalError, setGlobalError] = useState('');

  const inferLanguage = (fileName) => {
    const ext = fileName.split('.').pop().toLowerCase();
    if (ext === 'java') return 'Java';
    if (ext === 'js' || ext === 'jsx') return 'React';
    if (fileName.toLowerCase().includes('spring')) return 'Spring Boot';
    return 'Java'; // Default fallback
  };

  const handleFilesAdded = (filesList) => {
    setGlobalError('');
    const files = Array.from(filesList);
    
    // Validate ZIP/source files extension & sizes (e.g. limit 50MB)
    const validFiles = [];
    const invalidFiles = [];
    
    files.forEach((file) => {
      const ext = file.name.split('.').pop().toLowerCase();
      const validExtensions = ['zip', 'java', 'js', 'jsx', 'ts', 'tsx', 'py', 'cs'];
      
      if (!validExtensions.includes(ext)) {
        invalidFiles.push(`${file.name} (unsupported file type)`);
      } else if (file.size > 50 * 1024 * 1024) {
        invalidFiles.push(`${file.name} (exceeds 50MB size limit)`);
      } else {
        validFiles.push(file);
      }
    });

    if (invalidFiles.length > 0) {
      setGlobalError(`Rejected files: ${invalidFiles.join(', ')}`);
    }

    const newItems = validFiles.map((file, idx) => ({
      id: `${Date.now()}_${idx}_${Math.random()}`,
      file,
      projectName: file.name.replace(/\.[^/.]+$/, ''),
      language: inferLanguage(file.name),
      status: 'Ready',
      progress: 0,
      errorMessage: '',
    }));

    setQueue((prev) => [...prev, ...newItems]);
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      handleFilesAdded(e.target.files);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      handleFilesAdded(e.dataTransfer.files);
    }
  };

  const updateQueueItem = (id, fields) => {
    setQueue((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...fields } : item))
    );
  };

  const removeItem = (id) => {
    if (uploading) return;
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const clearQueue = () => {
    if (uploading) return;
    setQueue([]);
    setGlobalError('');
  };

  const handleStartReviewQueue = async () => {
    if (queue.length === 0) return;
    setUploading(true);
    setGlobalError('');

    let hasErrors = false;

    // Process file uploads sequentially to prevent overloading connections
    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      
      // Skip already uploaded successfully
      if (item.status === 'Success') continue;

      updateQueueItem(item.id, { status: 'Uploading', progress: 10, errorMessage: '' });

      const formData = new FormData();
      formData.append('file', item.file);
      formData.append('projectName', item.projectName.trim());
      formData.append('language', item.language);

      try {
        await api.post('/projects/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            updateQueueItem(item.id, { progress: Math.max(10, percentCompleted) });
          },
        });
        updateQueueItem(item.id, { status: 'Success', progress: 100 });
      } catch (err) {
        hasErrors = true;
        const msg = err.response?.data?.message || err.response?.data?.error || 'Upload failed. Try checking file size or format.';
        updateQueueItem(item.id, { status: 'Failed', progress: 0, errorMessage: msg });
      }
    }

    setUploading(false);

    // If all uploads succeeded, redirect to My Review Queue
    if (!hasErrors) {
      navigate('/dashboard/queue');
    } else {
      setGlobalError('Some files failed to upload. Review the statuses below and retry.');
    }
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = 2;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <DashboardLayout>
      <Box maxWidth={950} mx="auto" pt={2}>
        <Box mb={4}>
          <Typography variant="h4" fontWeight={800}>
            Upload Source Code Project
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Upload multiple project ZIPs or code files for asynchronous AST checks and AI-powered quality reviews.
          </Typography>
        </Box>

        {globalError && (
          <Alert severity="error" sx={{ mb: 3, borderRadius: 2.5 }}>
            {globalError}
          </Alert>
        )}

        <Box display="flex" flexDirection="column" gap={3}>
          {/* Drag & Drop File Zone */}
          <Paper
            elevation={0}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            sx={{
              p: 5,
              textAlign: 'center',
              borderRadius: 3,
              border: '2px dashed rgba(99, 102, 241, 0.4)',
              bgcolor: 'rgba(99, 102, 241, 0.03)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: '#6366f1',
                bgcolor: 'rgba(99, 102, 241, 0.08)',
              },
            }}
          >
            <input
              type="file"
              hidden
              multiple
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".zip,.java,.js,.jsx,.ts,.tsx,.py,.cs"
            />
            <Box
              sx={{
                width: 54,
                height: 54,
                borderRadius: 3,
                bgcolor: 'rgba(99, 102, 241, 0.15)',
                color: '#6366f1',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2,
              }}
            >
              <UploadCloud size={30} />
            </Box>
            <Typography variant="h6" fontWeight={700}>
              Drag & Drop Multiple Projects Here
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Support ZIP bundles and code files (.zip, .java, .js, .jsx) up to 50MB.
            </Typography>
          </Paper>

          {/* Queue Preview Section */}
          {queue.length > 0 && (
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="h6" fontWeight={700}>
                    Selected Projects Queue ({queue.length})
                  </Typography>
                  <Button
                    variant="text"
                    color="error"
                    disabled={uploading}
                    onClick={clearQueue}
                    sx={{ textTransform: 'none', fontWeight: 600 }}
                  >
                    Clear All
                  </Button>
                </Box>

                <TableContainer component={Paper} elevation={0}>
                  <Table size="small">
                    <TableHead sx={{ bgcolor: 'rgba(99, 102, 241, 0.05)' }}>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>Project Name</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Technology Stack</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>File Details</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>Progress / Status</TableCell>
                        <TableCell sx={{ fontWeight: 700 }} align="right">Remove</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {queue.map((item) => {
                        const isReady = item.status === 'Ready';
                        const isFailed = item.status === 'Failed';
                        const isSuccess = item.status === 'Success';
                        
                        return (
                          <TableRow key={item.id}>
                            <TableCell sx={{ py: 1.5, width: '30%' }}>
                              <TextField
                                size="small"
                                fullWidth
                                disabled={uploading || isSuccess}
                                value={item.projectName}
                                onChange={(e) =>
                                  updateQueueItem(item.id, { projectName: e.target.value })
                                }
                                placeholder="Enter Project Name"
                                inputProps={{ style: { fontSize: '0.875rem', fontWeight: 600 } }}
                              />
                            </TableCell>
                            <TableCell sx={{ width: '25%' }}>
                              <FormControl size="small" fullWidth disabled={uploading || isSuccess}>
                                <Select
                                  value={item.language}
                                  onChange={(e) =>
                                    updateQueueItem(item.id, { language: e.target.value })
                                  }
                                  sx={{ fontSize: '0.875rem' }}
                                >
                                  <MenuItem value="Java">Java</MenuItem>
                                  <MenuItem value="Spring Boot">Spring Boot</MenuItem>
                                  <MenuItem value="React">React</MenuItem>
                                  <MenuItem value="JavaScript">JavaScript</MenuItem>
                                </Select>
                              </FormControl>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" fontWeight={500} noWrap sx={{ maxWidth: 180 }}>
                                {item.file.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {formatBytes(item.file.size)}
                              </Typography>
                            </TableCell>
                            <TableCell sx={{ width: '20%' }}>
                              {isReady && (
                                <Chip label="Ready" color="info" size="small" sx={{ fontWeight: 700 }} />
                              )}
                              {item.status === 'Uploading' && (
                                <Box>
                                  <Typography variant="caption" fontWeight={700} color="primary" sx={{ display: 'block', mb: 0.5 }}>
                                    Uploading... {item.progress}%
                                  </Typography>
                                  <LinearProgress variant="determinate" value={item.progress} sx={{ height: 4, borderRadius: 2 }} />
                                </Box>
                              )}
                              {isSuccess && (
                                <Chip label="Uploaded" color="success" size="small" sx={{ fontWeight: 700 }} />
                              )}
                              {isFailed && (
                                <Tooltip title={item.errorMessage}>
                                  <Chip label="Failed" color="error" size="small" sx={{ fontWeight: 700, cursor: 'help' }} />
                                </Tooltip>
                              )}
                            </TableCell>
                            <TableCell align="right">
                              <IconButton
                                color="error"
                                size="small"
                                disabled={uploading || isSuccess}
                                onClick={() => removeItem(item.id)}
                              >
                                <Trash2 size={16} />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Box display="flex" justifyContent="space-between" mt={4}>
                  <Button
                    variant="outlined"
                    startIcon={<Plus size={18} />}
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
                  >
                    Add More Projects
                  </Button>
                  <Button
                    variant="contained"
                    disabled={uploading || queue.every(item => item.status === 'Success')}
                    onClick={handleStartReviewQueue}
                    endIcon={<Play size={18} />}
                    sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700, px: 4 }}
                  >
                    {uploading ? 'Uploading queue...' : 'Start Automated Code Review Queue'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )}
        </Box>
      </Box>
    </DashboardLayout>
  );
};

export default ProjectUpload;
