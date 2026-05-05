'use client';

export const dynamic = 'force-dynamic';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Skeleton,
  alpha,
} from '@mui/material';
import {
  PeopleOutlined,
  Inventory2Outlined,
  CategoryOutlined,
  StarOutlined,
  TrendingUpOutlined,
  ArrowForwardOutlined,
} from '@mui/icons-material';
import { useUsersStore } from '@/store/usersStore';
import { useProductsStore } from '@/store/productsStore';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: 'primary' | 'secondary' | 'success' | 'warning';
  trend?: string;
  loading?: boolean;
}

function StatCard({ title, value, icon, color, trend, loading }: StatCardProps) {
  if (loading) {
    return (
      <Paper
        elevation={0}
        sx={{
          p: 3,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
        }}
      >
        <Skeleton variant="circular" width={56} height={56} sx={{ mb: 2 }} />
        <Skeleton height={40} width="60%" />
        <Skeleton height={24} width="40%" />
      </Paper>
    );
  }

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        transition: 'all 0.3s',
        '&:hover': {
          boxShadow: (theme) => theme.shadows[4],
          transform: 'translateY(-4px)',
        },
      }}
    >
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: (theme) => alpha(theme.palette[color].main, 0.1),
          color: `${color}.main`,
          mb: 2,
        }}
      >
        {icon}
      </Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
        {value.toLocaleString()}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
        {trend && (
          <Chip
            icon={<TrendingUpOutlined sx={{ fontSize: 14 }} />}
            label={trend}
            size="small"
            color="success"
            sx={{ height: 20, fontSize: 11 }}
          />
        )}
      </Box>
    </Paper>
  );
}

export default function DashboardPage() {
  const {
    users,
    total: usersTotal,
    isLoading: usersLoading,
    fetchUsers,
  } = useUsersStore();

  const {
    products,
    total: productsTotal,
    categories,
    isLoading: productsLoading,
    fetchProducts,
    fetchCategories,
  } = useProductsStore();

  useEffect(() => {
    fetchUsers(1, 5);
    fetchProducts(1, 4);
    fetchCategories();
  }, [fetchUsers, fetchProducts, fetchCategories]);

  const stats = [
    {
      title: 'Total Users',
      value: usersTotal || 0,
      icon: <PeopleOutlined sx={{ fontSize: 28 }} />,
      color: 'primary' as const,
      trend: '+12%',
      loading: usersLoading,
    },
    {
      title: 'Total Products',
      value: productsTotal || 0,
      icon: <Inventory2Outlined sx={{ fontSize: 28 }} />,
      color: 'secondary' as const,
      trend: '+8%',
      loading: productsLoading,
    },
    {
      title: 'Categories',
      value: categories.length || 0,
      icon: <CategoryOutlined sx={{ fontSize: 28 }} />,
      color: 'warning' as const,
      loading: productsLoading,
    },
    {
      title: 'Avg Rating',
      value: '4.2',
      icon: <StarOutlined sx={{ fontSize: 28 }} />,
      color: 'success' as const,
      trend: '+0.3',
      loading: false,
    },
  ];

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Welcome back! 👋
      </Typography>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={stat.title}>
            <StatCard {...stat} />
          </Grid>
        ))}
      </Grid>

      {/* Recent Users & Products */}
      <Grid container spacing={3}>
        {/* Recent Users */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            elevation={0}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                p: 2.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Recent Users
              </Typography>
              <Button
                component={Link}
                href="/users"
                endIcon={<ArrowForwardOutlined />}
                size="small"
              >
                View All
              </Button>
            </Box>

            {usersLoading ? (
              <Box sx={{ p: 2 }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 2, mb: 2 }}>
                    <Skeleton variant="circular" width={40} height={40} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton width="60%" />
                      <Skeleton width="40%" />
                    </Box>
                  </Box>
                ))}
              </Box>
            ) : users.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <PeopleOutlined sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                <Typography color="text.secondary">No users found</Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>User</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Company</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.slice(0, 5).map((user) => (
                      <TableRow
                        key={user.id}
                        hover
                        component={Link}
                        href={`/users/${user.id}`}
                        sx={{
                          textDecoration: 'none',
                          cursor: 'pointer',
                          '&:last-child td': { border: 0 },
                        }}
                      >
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar src={user.image} sx={{ width: 36, height: 36 }}>
                              {user.firstName[0]}
                            </Avatar>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                              {user.firstName} {user.lastName}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {user.email}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {user.company?.name || '-'}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>

        {/* Recent Products */}
        <Grid size={{ xs: 12, lg: 6 }}>
          <Paper
            elevation={0}
            sx={{
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 3,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                p: 2.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Recent Products
              </Typography>
              <Button
                component={Link}
                href="/products"
                endIcon={<ArrowForwardOutlined />}
                size="small"
              >
                View All
              </Button>
            </Box>

            {productsLoading ? (
              <Box sx={{ p: 2 }}>
                <Grid container spacing={2}>
                  {[1, 2, 3, 4].map((i) => (
                    <Grid size={{ xs: 6 }} key={i}>
                      <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 2 }} />
                      <Skeleton sx={{ mt: 1 }} />
                      <Skeleton width="60%" />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ) : products.length === 0 ? (
              <Box sx={{ p: 4, textAlign: 'center' }}>
                <Inventory2Outlined sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                <Typography color="text.secondary">No products found</Typography>
              </Box>
            ) : (
              <Box sx={{ p: 2 }}>
                <Grid container spacing={2}>
                  {products.slice(0, 4).map((product) => (
                    <Grid size={{ xs: 6 }} key={product.id}>
                      <Box
                        component={Link}
                        href={`/products/${product.id}`}
                        sx={{
                          display: 'block',
                          textDecoration: 'none',
                          borderRadius: 2,
                          overflow: 'hidden',
                          border: '1px solid',
                          borderColor: 'divider',
                          transition: 'all 0.2s',
                          '&:hover': {
                            boxShadow: (theme) => theme.shadows[4],
                            transform: 'translateY(-2px)',
                          },
                        }}
                      >
                        <Box
                          component="img"
                          src={product.thumbnail}
                          alt={product.title}
                          sx={{
                            width: '100%',
                            height: 120,
                            objectFit: 'cover',
                            bgcolor: 'grey.100',
                          }}
                        />
                        <Box sx={{ p: 1.5 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 500,
                              mb: 0.5,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {product.title}
                          </Typography>
                          <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
                            ${product.price}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
