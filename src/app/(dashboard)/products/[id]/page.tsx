'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box,
  Button,
  Paper,
  Typography,
  Chip,
  Divider,
  LinearProgress,
  Breadcrumbs,
  Link as MuiLink,
  Rating,
  alpha,
  Grid,
} from '@mui/material';
import {
  ArrowBack,
  ChevronLeft,
  ChevronRight,
  ShoppingBagOutlined,
} from '@mui/icons-material';
import { useProductsStore } from '@/store/productsStore';
import ErrorAlert from '@/components/ui/ErrorAlert';
import PageHeader from '@/components/ui/PageHeader';

function ProductDetailSkeleton() {
  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 5 }}>
        <Paper
          elevation={0}
          sx={{
            height: 380,
            bgcolor: 'grey.100',
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
          }}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 7 }}>
        <Box sx={{ mb: 3 }}>
          <Box sx={{ height: 32, bgcolor: 'grey.200', borderRadius: 1, mb: 2 }} />
          <Box sx={{ height: 24, bgcolor: 'grey.200', borderRadius: 1, width: '60%' }} />
        </Box>
      </Grid>
    </Grid>
  );
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { selectedProduct, isLoadingProduct, error, fetchProductById } = useProductsStore();
  const id = Number(params.id);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  /* useCallback: Memoizes retry handler. */
  const handleRetry = useCallback(() => {
    fetchProductById(id);
  }, [id, fetchProductById]);

  /* useCallback: Memoizes back button handler. */
  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  /* useCallback: Navigate to previous image. */
  const handlePrevImage = useCallback(() => {
    if (selectedProduct?.images) {
      setSelectedImageIndex((prev) =>
        prev === 0 ? selectedProduct.images.length - 1 : prev - 1
      );
    }
  }, [selectedProduct]);

  /* useCallback: Navigate to next image. */
  const handleNextImage = useCallback(() => {
    if (selectedProduct?.images) {
      setSelectedImageIndex((prev) =>
        prev === selectedProduct.images.length - 1 ? 0 : prev + 1
      );
    }
  }, [selectedProduct]);

  /* useMemo: Calculate original price before discount. */
  const originalPrice = useMemo(() => {
    if (!selectedProduct) return 0;
    return selectedProduct.price / (1 - selectedProduct.discountPercentage / 100);
  }, [selectedProduct]);

  /* useMemo: Calculate stock level for progress bar. */
  const stockPercentage = useMemo(() => {
    if (!selectedProduct) return 0;
    return Math.min((selectedProduct.stock / 100) * 100, 100);
  }, [selectedProduct]);

  /* useMemo: Determine stock level color. */
  const stockColor = useMemo(() => {
    if (!selectedProduct) return 'success';
    if (selectedProduct.stock > 50) return 'success';
    if (selectedProduct.stock > 20) return 'warning';
    return 'error';
  }, [selectedProduct]);

  useEffect(() => {
    if (id) fetchProductById(id);
  }, [id, fetchProductById]);

  if (isLoadingProduct) {
    return (
      <Box>
        <PageHeader
          icon={<ShoppingBagOutlined sx={{ fontSize: 28 }} />}
          title="Product Details"
          subtitle="View complete product information"
          color="secondary"
        />
        <ProductDetailSkeleton />
      </Box>
    );
  }

  if (error || !selectedProduct) {
    return (
      <Box>
        <PageHeader
          icon={<ShoppingBagOutlined sx={{ fontSize: 28 }} />}
          title="Product Details"
          subtitle="View complete product information"
          color="secondary"
        />
        <ErrorAlert message={error || 'Product not found'} onRetry={handleRetry} />
      </Box>
    );
  }

  const currentImage = selectedProduct.images?.[selectedImageIndex] || selectedProduct.thumbnail;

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
          onClick={() => router.push('/products')}
          sx={{ cursor: 'pointer' }}
        >
          Products
        </MuiLink>
        <MuiLink
          component="button"
          variant="body2"
          onClick={() => router.push('/products')}
          sx={{ cursor: 'pointer', textTransform: 'capitalize' }}
        >
          {selectedProduct.category}
        </MuiLink>
        <Typography variant="body2" color="text.primary">
          {selectedProduct.title}
        </Typography>
      </Breadcrumbs>

      {/* Page Header */}
      <PageHeader
        icon={<ShoppingBagOutlined sx={{ fontSize: 28 }} />}
        title="Product Details"
        subtitle="View complete product information"
        color="secondary"
        action={
          <Button startIcon={<ArrowBack />} onClick={handleBack} variant="outlined">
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
      <Grid container spacing={4}>
        {/* Left Column - Images */}
        <Grid size={{ xs: 12, md: 5 }}>
          {/* Main Image */}
          <Paper
            elevation={0}
            sx={{
              position: 'relative',
              height: 380,
              borderRadius: 3,
              overflow: 'hidden',
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'grey.50',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
            }}
          >
            <Box
              component="img"
              src={currentImage}
              alt={selectedProduct.title}
              sx={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
              }}
            />

            {/* Navigation Buttons */}
            {selectedProduct.images && selectedProduct.images.length > 1 && (
              <>
                <Button
                  onClick={handlePrevImage}
                  sx={{
                    position: 'absolute',
                    left: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    bgcolor: (theme) => alpha(theme.palette.background.paper, 0.9),
                    '&:hover': {
                      bgcolor: (theme) => alpha(theme.palette.background.paper, 1),
                    },
                    minWidth: 'auto',
                    p: 1,
                  }}
                >
                  <ChevronLeft />
                </Button>
                <Button
                  onClick={handleNextImage}
                  sx={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    bgcolor: (theme) => alpha(theme.palette.background.paper, 0.9),
                    '&:hover': {
                      bgcolor: (theme) => alpha(theme.palette.background.paper, 1),
                    },
                    minWidth: 'auto',
                    p: 1,
                  }}
                >
                  <ChevronRight />
                </Button>
              </>
            )}
          </Paper>

          {/* Thumbnail Strip */}
          {selectedProduct.images && selectedProduct.images.length > 1 && (
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                overflowX: 'auto',
                pb: 1,
              }}
            >
              {selectedProduct.images.map((image, index) => (
                <Box
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  sx={{
                    width: 72,
                    height: 72,
                    borderRadius: 2,
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: selectedImageIndex === index ? '2px solid' : '1px solid',
                    borderColor: selectedImageIndex === index ? 'primary.main' : 'divider',
                    flexShrink: 0,
                    transition: 'all 0.2s',
                    '&:hover': {
                      borderColor: 'primary.main',
                    },
                  }}
                >
                  <Box
                    component="img"
                    src={image}
                    alt={`${selectedProduct.title} ${index + 1}`}
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />
                </Box>
              ))}
            </Box>
          )}
        </Grid>

        {/* Right Column - Details */}
        <Grid size={{ xs: 12, md: 7 }}>
          {/* Title */}
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
            {selectedProduct.title}
          </Typography>

          {/* Brand and Category */}
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Chip label={selectedProduct.brand} size="small" />
            <Chip
              label={selectedProduct.category}
              size="small"
              sx={{ textTransform: 'capitalize' }}
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Price Section */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Typography variant="h4" sx={{ color: 'primary.main', fontWeight: 700 }}>
              ${selectedProduct.price}
            </Typography>
            {selectedProduct.discountPercentage > 0 && (
              <>
                <Typography
                  variant="body2"
                  sx={{
                    textDecoration: 'line-through',
                    color: 'text.secondary',
                  }}
                >
                  ${originalPrice.toFixed(2)}
                </Typography>
                <Chip
                  label={`-${selectedProduct.discountPercentage.toFixed(0)}%`}
                  color="error"
                  size="small"
                  sx={{ fontWeight: 600 }}
                />
              </>
            )}
          </Box>

          {/* Rating */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Rating value={selectedProduct.rating} readOnly precision={0.5} />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {selectedProduct.rating} out of 5
            </Typography>
          </Box>

          {/* Stock Indicator */}
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Stock Level
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedProduct.stock} items available
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={stockPercentage}
              color={stockColor}
              sx={{ height: 8, borderRadius: 4 }}
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Description */}
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            {selectedProduct.description}
          </Typography>

          {/* Specs Grid */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              mb: 3,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Product Specifications
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    SKU
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {selectedProduct.id}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Category
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500, textTransform: 'capitalize' }}>
                    {selectedProduct.category}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Brand
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {selectedProduct.brand}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Rating
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {selectedProduct.rating} / 5
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              size="large"
              fullWidth
              startIcon={<ShoppingBagOutlined />}
            >
              Add to Cart
            </Button>
            <Button
              variant="text"
              onClick={handleBack}
              startIcon={<ArrowBack />}
            >
              Back to Products
            </Button>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
