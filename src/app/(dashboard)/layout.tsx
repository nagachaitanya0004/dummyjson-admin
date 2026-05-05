'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { Box, useMediaQuery, useTheme, Skeleton } from '@mui/material';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      redirect('/login');
    },
  });

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync sidebar state with screen size changes
  const handleSidebarToggle = () => setSidebarOpen(!sidebarOpen);
  const handleSidebarClose = () => setSidebarOpen(false);

  if (status === 'loading') {
    return (
      <Box sx={{ display: 'flex', height: '100vh' }}>
        {/* Sidebar Skeleton */}
        <Box
          sx={{
            width: 260,
            borderRight: '1px solid',
            borderColor: 'divider',
            display: { xs: 'none', md: 'block' },
          }}
        >
          <Skeleton variant="rectangular" height={80} />
          <Box sx={{ p: 2 }}>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} height={48} sx={{ mb: 1, borderRadius: 2 }} />
            ))}
          </Box>
        </Box>

        {/* Main Content Skeleton */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Skeleton variant="rectangular" height={64} />
          <Box sx={{ p: 3 }}>
            <Skeleton height={40} width="30%" sx={{ mb: 3 }} />
            <Skeleton variant="rectangular" height={200} sx={{ mb: 2, borderRadius: 2 }} />
            <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
          </Box>
        </Box>
      </Box>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      {/* Sidebar */}
      <Sidebar open={isMobile ? sidebarOpen : true} onClose={handleSidebarClose} />

      {/* Main Area */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'auto',
        }}
      >
        {/* Topbar */}
        <Topbar onMenuClick={handleSidebarToggle} />

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flex: 1,
            p: 3,
            bgcolor: 'background.default',
            overflow: 'auto',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
