'use client';

import { Box, Skeleton, Table, TableBody, TableCell, TableRow, Grid, Card } from '@mui/material';

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export function TableSkeleton({ rows = 5, columns = 5 }: TableSkeletonProps) {
  return (
    <Table>
      <TableBody>
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <TableRow key={rowIdx}>
            {Array.from({ length: columns }).map((_, colIdx) => (
              <TableCell key={colIdx}>
                <Skeleton variant="text" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

interface CardGridSkeletonProps {
  count?: number;
}

export function CardGridSkeleton({ count = 12 }: CardGridSkeletonProps) {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: count }).map((_, idx) => (
        <Grid key={idx} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
          <Card sx={{ height: '100%' }}>
            <Skeleton variant="rectangular" sx={{ width: '100%', paddingBottom: '100%' }} />
            <Box sx={{ p: 2 }}>
              <Skeleton variant="text" sx={{ mb: 1 }} />
              <Skeleton variant="text" width="80%" />
            </Box>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}

export function DetailSkeleton() {
  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 6 }}>
        <Skeleton variant="rectangular" sx={{ width: '100%', height: 300, mb: 2 }} />
        <Skeleton variant="text" sx={{ mb: 1 }} />
        <Skeleton variant="text" width="80%" />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        {Array.from({ length: 4 }).map((_, idx) => (
          <Box key={idx} sx={{ mb: 3 }}>
            <Skeleton variant="text" width="40%" sx={{ mb: 1 }} />
            <Skeleton variant="text" />
            <Skeleton variant="text" width="90%" />
          </Box>
        ))}
      </Grid>
    </Grid>
  );
}
