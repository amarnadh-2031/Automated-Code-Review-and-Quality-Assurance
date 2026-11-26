import React from 'react';
import { Chip } from '@mui/material';

const SeverityChip = ({ severity, size = "small" }) => {
  const getStyle = (sev) => {
    switch (sev?.toUpperCase()) {
      case 'CRITICAL':
        return { bg: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)' };
      case 'HIGH':
        return { bg: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', border: '1px solid rgba(245, 158, 11, 0.3)' };
      case 'MEDIUM':
        return { bg: 'rgba(99, 102, 241, 0.15)', color: '#6366f1', border: '1px solid rgba(99, 102, 241, 0.3)' };
      case 'LOW':
      default:
        return { bg: 'rgba(16, 185, 129, 0.15)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)' };
    }
  };

  const style = getStyle(severity);

  return (
    <Chip
      label={severity || 'LOW'}
      size={size}
      sx={{
        backgroundColor: style.bg,
        color: style.color,
        border: style.border,
        fontWeight: 700,
        fontSize: '0.7rem',
        letterSpacing: '0.5px',
      }}
    />
  );
};

export default SeverityChip;
