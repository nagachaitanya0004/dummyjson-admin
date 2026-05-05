'use client';

import { Box, Button, Paper, Typography } from '@mui/material';

interface ErrorPageProps {
  error: Error;
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        gap: 2,
        p: 3,
      }}
    >
      <Typography variant="h4">Something went wrong</Typography>
      <Paper
        sx={{
          p: 2,
          bgcolor: 'grey.100',
          maxWidth: 600,
          width: '100%',
          overflow: 'auto',
        }}
      >
        <Typography
          component="code"
          variant="body2"
          sx={{
            fontFamily: 'monospace',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {error.message}
        </Typography>
      </Paper>
      <Button variant="contained" onClick={reset}>
        Try Again
      </Button>
    </Box>
  );
}
