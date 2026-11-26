import React from 'react';
import { Box, Typography } from '@mui/material';

const CircularScore = ({ score, size = 110, strokeWidth = 10, label = "Quality Score" }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getColor = (val) => {
    if (val >= 85) return '#10b981'; // Green
    if (val >= 70) return '#6366f1'; // Indigo
    if (val >= 50) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  const strokeColor = getColor(score);

  return (
    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center">
      <Box position="relative" display="inline-flex">
        <svg width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(148, 163, 184, 0.15)"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            style={{
              transition: 'stroke-dashoffset 1s ease-in-out',
              transform: 'rotate(-90deg)',
              transformOrigin: '50% 50%',
            }}
          />
        </svg>
        <Box
          top={0}
          left={0}
          bottom={0}
          right={0}
          position="absolute"
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
        >
          <Typography variant="h5" component="div" fontWeight={800} sx={{ color: strokeColor }}>
            {score}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
            / 100
          </Typography>
        </Box>
      </Box>
      {label && (
        <Typography variant="body2" fontWeight={600} color="text.secondary" sx={{ mt: 1 }}>
          {label}
        </Typography>
      )}
    </Box>
  );
};

export default CircularScore;
