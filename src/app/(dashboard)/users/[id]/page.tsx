'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Button,
  Grid,
  Paper,
  Typography,
  Avatar,
  Chip,
  Skeleton,
  Breadcrumbs,
  Link as MuiLink,
  alpha,
} from '@mui/material';
import {
  ArrowBack,
  Email,
  Phone,
  Cake,
  Wc,
  Business,
  AccountBalance,
  Map,
} from '@mui/icons-material';
import { useUsersStore } from '@/store/usersStore';
import ErrorAlert from '@/components/ui/ErrorAlert';
import PageHeader from '@/components/ui/PageHeader';

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | React.ReactNode;
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
          color: 'primary.main',
        }}
      >
        {icon}
      </Box>
      <Box>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {value}
        </Typography>
      </Box>
    </Box>
  );
}

function UserDetailSkeleton() {
  return (
    <Grid container spacing={3}>
      {/* Left Column */}
      <Grid size={{ xs: 12, md: 4 }}>
        <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Skeleton variant="circular" width={120} height={120} sx={{ mx: 'auto', mb: 2 }} />
            <Skeleton height={32} width="80%" sx={{ mx: 'auto', mb: 1 }} />
            <Skeleton height={24} width="60%" sx={{ mx: 'auto' }} />
          </Box>
          {[1, 2, 3, 4, 5].map((i) => (
            <Box key={i} sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Skeleton variant="circular" width={40} height={40} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="40%" />
                <Skeleton width="70%" />
              </Box>
            </Box>
          ))}
        </Paper>
      </Grid>

      {/* Right Column */}
      <Grid size={{ xs: 12, md: 8 }}>
        {[1, 2, 3].map((i) => (
          <Paper key={i} elevation={0} sx={{ p: 3, mb: 3, border: '1px solid', borderColor: 'divider', borderRadius: 3 }}>
            <Skeleton height={24} width="40%" sx={{ mb: 2 }} />
            {[1, 2, 3].map((j) => (
              <Skeleton key={j} height={20} width="80%" sx={{ mb: 1 }} />
            ))}
          </Paper>
        ))}
      </Grid>
    </Grid>
  );
}

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { selectedUser, isLoadingUser, error, fetchUserById } = useUsersStore();
  const id = Number(params.id);

  /* useCallback: Memoizes retry handler to prevent unnecessary re-renders
   * of ErrorAlert component if it were memoized. */
  const handleRetry = useCallback(() => {
    fetchUserById(id);
  }, [id, fetchUserById]);

  /* useCallback: Memoizes back button handler. */
  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  /* useMemo: Formats address string once and memoizes it.
   * Without this, address would be recalculated on every render. */
  const formattedAddress = useMemo(() => {
    if (!selectedUser?.address) return '-';
    const { address } = selectedUser;
    return `${address.address}, ${address.city}, ${address.state} ${address.postalCode}, ${address.country}`;
  }, [selectedUser]);

  /* useMemo: Formats bank details once and memoizes.
   * Prevents recalculation on every render. */
  const maskedCardNumber = useMemo(() => {
    if (!selectedUser?.bank?.cardNumber) return '-';
    const card = selectedUser.bank.cardNumber;
    return `•••• •••• •••• ${card.slice(-4)}`;
  }, [selectedUser]);

  useEffect(() => {
    if (id) fetchUserById(id);
  }, [id, fetchUserById]);

  if (isLoadingUser) {
    return (
      <Box>
        <PageHeader
          icon={<ArrowBack />}
          title="User Details"
          subtitle="View complete user information"
          color="primary"
        />
        <UserDetailSkeleton />
      </Box>
    );
  }

  if (error || !selectedUser) {
    return (
      <Box>
        <PageHeader
          icon={<ArrowBack />}
          title="User Details"
          subtitle="View complete user information"
          color="primary"
        />
        <ErrorAlert message={error || 'User not found'} onRetry={handleRetry} />
      </Box>
    );
  }

  return (
    <Box>
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 2 }}>
        <MuiLink
          component="button"
          variant="body2"
          onClick={() => router.push('/dashboard')}
          sx={{ cursor: 'pointer' }}
        >
          Home
        </MuiLink>
        <MuiLink
          component="button"
          variant="body2"
          onClick={() => router.push('/users')}
          sx={{ cursor: 'pointer' }}
        >
          Users
        </MuiLink>
        <Typography variant="body2" color="text.primary">
          {selectedUser.firstName} {selectedUser.lastName}
        </Typography>
      </Breadcrumbs>

      {/* Page Header */}
      <PageHeader
        icon={<ArrowBack />}
        title="User Details"
        subtitle="View complete user information"
        color="primary"
        action={
          <Button
            startIcon={<ArrowBack />}
            onClick={handleBack}
            variant="outlined"
          >
            Back
          </Button>
        }
      />

      {/* Error Alert */}
      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorAlert message={error} onRetry={handleRetry} />
        </Box>
      )}

      {/* Content Grid */}
      <Grid container spacing={3}>
        {/* Left Column - User Info */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
              textAlign: 'center',
            }}
          >
            {/* Avatar */}
            <Avatar
              src={selectedUser.image}
              sx={{
                width: 120,
                height: 120,
                mx: 'auto',
                mb: 2,
                border: '4px solid',
                borderColor: 'primary.main',
              }}
            >
              {selectedUser.firstName[0]}
            </Avatar>

            {/* Name */}
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
              {selectedUser.firstName} {selectedUser.lastName}
            </Typography>

            {/* Username */}
            <Chip
              label={`@${selectedUser.username}`}
              size="small"
              sx={{ mb: 2 }}
            />

            {/* Status */}
            <Chip
              label="Active"
              color="success"
              size="small"
              sx={{ mb: 3 }}
            />

            {/* Info Rows */}
            <Box sx={{ textAlign: 'left' }}>
              <InfoRow
                icon={<Email fontSize="small" />}
                label="Email"
                value={selectedUser.email}
              />
              <InfoRow
                icon={<Phone fontSize="small" />}
                label="Phone"
                value={selectedUser.phone}
              />
              <InfoRow
                icon={<Cake fontSize="small" />}
                label="Age"
                value={selectedUser.age}
              />
              <InfoRow
                icon={<Wc fontSize="small" />}
                label="Gender"
                value={selectedUser.gender}
              />
              <InfoRow
                icon={<Cake fontSize="small" />}
                label="Birth Date"
                value={new Date(selectedUser.birthDate).toLocaleDateString()}
              />
            </Box>

            {/* Actions */}
            <Box sx={{ display: 'flex', gap: 1, mt: 3 }}>
              <Button variant="outlined" fullWidth>
                Edit User
              </Button>
              <Button variant="outlined" color="error" fullWidth>
                Delete
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Right Column - Details */}
        <Grid size={{ xs: 12, md: 8 }}>
          {/* Company Information */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              mb: 3,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Business sx={{ color: 'primary.main' }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Company Information
              </Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Company Name
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {selectedUser.company?.name || '-'}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Department
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {selectedUser.company?.department || '-'}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Title
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {selectedUser.company?.title || '-'}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Role
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {selectedUser.role || '-'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>

          {/* Address */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              mb: 3,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Map sx={{ color: 'primary.main' }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Address
              </Typography>
            </Box>
            <Typography variant="body2">{formattedAddress}</Typography>
          </Paper>

          {/* Bank Details */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <AccountBalance sx={{ color: 'primary.main' }} />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Bank Details
              </Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Card Type
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {selectedUser.bank?.cardType || '-'}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Card Number
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {maskedCardNumber}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Currency
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {selectedUser.bank?.currency || '-'}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    IBAN
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {selectedUser.bank?.iban || '-'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
