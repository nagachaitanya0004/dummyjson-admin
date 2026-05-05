'use client';

import { memo } from 'react';
import { Grid, Card, Skeleton, Box, Typography } from '@mui/material';
import { Inventory2Outlined } from '@mui/icons-material';
import { Product } from '@/types';
import ProductCard from './ProductCard';

interface ProductsGridProps {
  products: Product[];
  isLoading: boolean;
  onProductClick: (id: number) => void;
}

/* React.memo: Prevents re-renders when parent updates but products array
 * reference is stable. Critical for performance when filtering/searching. */
const ProductsGrid = memo(function ProductsGrid({
  products,
  isLoading,
  onProductClick,
}: ProductsGridProps) {
  if (isLoading) {
    return (
      <Grid container spacing={3}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={i}>
            <Card
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 3,
                height: '100%',
              }}
            >
              <Skeleton variant="rectangular" height={220} />
              <Box sx={{ p: 2 }}>
                <Skeleton height={24} sx={{ mb: 1 }} />
                <Skeleton height={20} width="60%" sx={{ mb: 2 }} />
                <Skeleton height={20} width="80%" />
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    );
  }

  if (products.length === 0) {
    return (
      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              py: 8,
            }}
          >
            <Inventory2Outlined sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No products found
            </Typography>
            <Typography variant="body2" color="text.disabled">
              Try adjusting your search or filters
            </Typography>
          </Box>
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={3}>
      {products.map((product) => (
        <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={product.id}>
          <ProductCard product={product} onClick={onProductClick} />
        </Grid>
      ))}
    </Grid>
  );
});

export default ProductsGrid;
