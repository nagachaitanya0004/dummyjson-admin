'use client';

import { Box, Button, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';

export default function NotFound() {
  const router = useRouter();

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
      <Typography
        sx={{
          fontSize: 120,
          fontWeight: 900,
          color: 'primary.light',
          lineHeight: 1,
          mb: 2,
        }}
      >
        404
      </Typography>
      <Typography variant="h4">Page not found</Typography>
      <Typography variant="body1" color="textSecondary" sx={{ textAlign: 'center', maxWidth: 500 }}>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
        <Button variant="contained" onClick={() => router.push('/dashboard')}>
          Go to Dashboard
        </Button>
        <Button variant="outlined" onClick={() => router.back()}>
          Go Back
        </Button>
      </Box>
    </Box>
  );
}
