'use client';

import { memo } from 'react';
import {
  Card,
  CardActionArea,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Box,
  Chip,
  alpha,
} from '@mui/material';
import { StarOutlined } from '@mui/icons-material';
import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onClick: (id: number) => void;
}

/* React.memo: ProductsGrid renders 12+ cards. Without memo, all 12 re-render
 * whenever parent state (search input, pagination) changes. With memo,
 * only cards whose product prop changed re-render. This is critical for
 * performance when filtering/searching through large product lists. */
const ProductCard = memo(function ProductCard({ product, onClick }: ProductCardProps) {
  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s',
        '&:hover': {
          boxShadow: (theme) => theme.shadows[8],
          transform: 'translateY(-4px)',
        },
      }}
    >
      <CardActionArea
        onClick={() => onClick(product.id)}
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
        }}
      >
        {/* Image with Category Overlay */}
        <Box sx={{ position: 'relative', overflow: 'hidden' }}>
          <CardMedia
            component="img"
            image={product.thumbnail}
            alt={product.title}
            sx={{
              height: 220,
              objectFit: 'cover',
              bgcolor: 'grey.100',
            }}
          />
          {/* Category Chip Overlay */}
          <Chip
            label={product.category}
            size="small"
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: (theme) => alpha(theme.palette.background.paper, 0.95),
              fontWeight: 600,
              textTransform: 'capitalize',
            }}
          />
        </Box>

        {/* Content */}
        <CardContent sx={{ flex: 1 }}>
          <Typography
            variant="body1"
            sx={{
              fontWeight: 600,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              mb: 0.5,
            }}
          >
            {product.title}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              mb: 1,
            }}
          >
            {product.brand}
          </Typography>

          {/* Rating and Stock */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <StarOutlined sx={{ fontSize: 16, color: 'warning.main' }} />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {product.rating}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ({product.rating})
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ ml: 'auto', fontSize: '0.75rem' }}
            >
              {product.stock} in stock
            </Typography>
          </Box>
        </CardContent>
      </CardActionArea>

      {/* Actions */}
      <CardActions sx={{ mt: 'auto', pt: 0 }}>
        <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 700 }}>
          ${product.price}
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        {product.discountPercentage > 0 && (
          <Chip
            label={`-${product.discountPercentage.toFixed(0)}%`}
            color="error"
            size="small"
            sx={{ fontWeight: 600 }}
          />
        )}
      </CardActions>
    </Card>
  );
});

ProductCard.displayName = 'ProductCard';
/* displayName: Makes React DevTools show "ProductCard" instead of
 * "memo(Component)" — crucial for debugging performance issues in production. */

export default ProductCard;
