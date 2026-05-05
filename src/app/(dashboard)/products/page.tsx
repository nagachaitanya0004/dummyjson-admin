'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Paper,
  FormControl,
  Select,
  MenuItem,
  Typography,
  Pagination,
  Chip,
} from '@mui/material';
import { ShoppingBagOutlined } from '@mui/icons-material';
import { useProductsStore } from '@/store/productsStore';
import ProductsGrid from '@/components/products/ProductsGrid';
import PageHeader from '@/components/ui/PageHeader';
import SearchBar from '@/components/ui/SearchBar';
import ErrorAlert from '@/components/ui/ErrorAlert';

export default function ProductsPage() {
  const router = useRouter();
  const {
    products,
    total,
    skip,
    limit,
    searchQuery,
    selectedCategory,
    categories,
    isLoading,
    error,
    fetchProducts,
    searchProducts,
    fetchProductsByCategory,
    fetchCategories,
    setSkip,
    setSelectedCategory,
  } = useProductsStore();

  const [searchInput, setSearchInput] = useState(searchQuery || '');
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  /* useMemo: Pagination math runs on every render. Memoizing avoids
   * recalculating when unrelated state (like searchInput typing) changes.
   * Without this, currentPage and totalPages would be recalculated on every
   * keystroke in the search input, even though they only depend on skip/limit/total. */
  const currentPage = useMemo(() => Math.floor(skip / limit), [skip, limit]);
  const totalPages = useMemo(() => Math.ceil(total / limit), [total, limit]);

  /* useMemo: Calculate the range of displayed items for "Showing X-Y of Z" text.
   * This prevents recalculation on every render, especially during typing. */
  const displayRange = useMemo(() => {
    const start = total === 0 ? 0 : skip + 1;
    const end = Math.min(skip + limit, total);
    return { start, end };
  }, [skip, limit, total]);

  /* useCallback + debounce: Without useCallback, a new debounced function is created
   * every render, destroying the debounce timer. Memoization preserves the same
   * function instance across renders, making debounce work correctly. */
  const handleSearch = useCallback(
    (query: string) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(async () => {
        if (query.trim()) {
          await searchProducts(query);
        } else if (selectedCategory) {
          await fetchProductsByCategory(selectedCategory);
        } else {
          await fetchProducts(0, limit);
        }
      }, 400);
    },
    [limit, selectedCategory, searchProducts, fetchProductsByCategory, fetchProducts]
  );

  /* useCallback: Memoizes category change handler. */
  const handleCategoryChange = useCallback(
    (category: string) => {
      setSelectedCategory(category);
      setSkip(0);
      if (category) {
        fetchProductsByCategory(category);
      } else {
        fetchProducts(0, limit);
      }
    },
    [limit, setSelectedCategory, setSkip, fetchProductsByCategory, fetchProducts]
  );

  /* useCallback: Memoizes page change handler. */
  const handlePageChange = useCallback(
    (_: unknown, page: number) => {
      const newSkip = (page - 1) * limit;
      setSkip(newSkip);
      if (searchQuery) {
        searchProducts(searchQuery);
      } else if (selectedCategory) {
        fetchProductsByCategory(selectedCategory);
      } else {
        fetchProducts(newSkip, limit);
      }
    },
    [limit, searchQuery, selectedCategory, setSkip, searchProducts, fetchProductsByCategory, fetchProducts]
  );

  /* useCallback: Memoizes product click handler. */
  const handleProductClick = useCallback(
    (id: number) => {
      router.push(`/products/${id}`);
    },
    [router]
  );

  /* useCallback: Memoizes search input change handler. */
  const handleSearchInputChange = useCallback(
    (value: string) => {
      setSearchInput(value);
      handleSearch(value);
    },
    [handleSearch]
  );

  /* useCallback: Memoizes clear handler. */
  const handleSearchClear = useCallback(() => {
    setSearchInput('');
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    if (selectedCategory) {
      fetchProductsByCategory(selectedCategory);
    } else {
      fetchProducts(0, limit);
    }
  }, [limit, selectedCategory, fetchProductsByCategory, fetchProducts]);

  /* useCallback: Clear search filter. */
  const handleClearSearch = useCallback(() => {
    setSearchInput('');
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    if (selectedCategory) {
      fetchProductsByCategory(selectedCategory);
    } else {
      fetchProducts(0, limit);
    }
  }, [limit, selectedCategory, fetchProductsByCategory, fetchProducts]);

  /* useCallback: Clear category filter. */
  const handleClearCategory = useCallback(() => {
    setSelectedCategory('');
    setSkip(0);
    if (searchInput) {
      searchProducts(searchInput);
    } else {
      fetchProducts(0, limit);
    }
  }, [searchInput, limit, setSelectedCategory, setSkip, searchProducts, fetchProducts]);

  // Initial data fetch on mount
  useEffect(() => {
    fetchCategories();
    if (products.length === 0 && !isLoading) {
      fetchProducts(0, limit);
    }
  }, [products.length, isLoading, fetchProducts, fetchCategories, limit]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return (
    <Box>
      <PageHeader
        icon={<ShoppingBagOutlined sx={{ fontSize: 28 }} />}
        title="Products"
        subtitle="Browse and manage all products"
        color="secondary"
      />

      {/* Filters Toolbar */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          display: 'flex',
          gap: 2,
          alignItems: 'center',
          flexWrap: 'wrap',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
        }}
      >
        <SearchBar
          value={searchInput}
          onChange={handleSearchInputChange}
          onClear={handleSearchClear}
          placeholder="Search products..."
        />

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <Select
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            <MenuItem value="">All Categories</MenuItem>
            {categories.map((category) => (
              <MenuItem key={category} value={category} sx={{ textTransform: 'capitalize' }}>
                {category}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Box sx={{ flex: 1 }} />

        <Typography variant="body2" color="text.secondary">
          Showing {displayRange.start}–{displayRange.end} of {total}
        </Typography>
      </Paper>

      {/* Active Filters Display */}
      {(searchQuery || selectedCategory) && (
        <Box sx={{ mb: 3, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {searchQuery && (
            <Chip
              label={`Search: "${searchQuery}"`}
              onDelete={handleClearSearch}
              size="small"
            />
          )}
          {selectedCategory && (
            <Chip
              label={`Category: ${selectedCategory}`}
              onDelete={handleClearCategory}
              size="small"
            />
          )}
        </Box>
      )}

      {/* Error Alert */}
      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorAlert
            message={error}
            onRetry={() => fetchProducts(skip, limit)}
          />
        </Box>
      )}

      {/* Products Grid */}
      <ProductsGrid
        products={products}
        isLoading={isLoading}
        onProductClick={handleProductClick}
      />

      {/* Pagination */}
      {!isLoading && products.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages}
            page={currentPage + 1}
            onChange={handlePageChange}
            color="primary"
            shape="rounded"
            showFirstButton
            showLastButton
          />
        </Box>
      )}
    </Box>
  );
}
