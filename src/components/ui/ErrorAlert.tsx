'use client';

import { Alert, AlertTitle, Button, Box } from '@mui/material';

interface ErrorAlertProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export default function ErrorAlert({ message, onRetry, onDismiss }: ErrorAlertProps) {
  return (
    <Alert
      severity="error"
      onClose={onDismiss}
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Box>
        <AlertTitle>Error</AlertTitle>
        {message}
      </Box>
      {onRetry && (
        <Button size="small" variant="outlined" onClick={onRetry} sx={{ whiteSpace: 'nowrap' }}>
          Retry
        </Button>
      )}
    </Alert>
  );
}
