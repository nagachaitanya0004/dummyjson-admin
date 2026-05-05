/*
 * Why Zustand over Redux:
 * - Zero boilerplate: no actions/reducers/dispatchers to wire up
 * - Built-in async: async functions work natively without middleware like redux-thunk
 * - Small footprint: <1KB gzipped vs Redux Toolkit's 11KB+
 * - Hook-based API: components subscribe only to the slice they need (prevents over-renders)
 * - Immer integration: safe immutable updates with mutable syntax via produce()
 * - Perfect for small-medium apps where Redux's complexity adds no value
 */

import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Product, PaginatedResponse } from '@/types';
import { getProducts, getProductById, searchProducts as searchProductsApi } from '@/lib/api/productsApi';
import axiosInstance from '@/lib/api/axiosInstance';

/**
 * Cache Entry Structure
 * 
 * Same TTL strategy as usersStore: 5 minutes
 * Why same TTL?
 * - Consistent caching behavior across app
 * - Product data changes infrequently on demo API
 * - Easy to reason about cache invalidation
 */
interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

/**
 * ProductsStore State Shape
 * 
 * Why three loading states?
 * - isLoading: for list operations (fetchProducts, searchProducts, fetchByCategory)
 * - isLoadingProduct: for single product fetch (fetchProductById)
 * - isLoadingCategories: for categories fetch (one-time on app start)
 * 
 * This granular approach prevents UI flicker and allows independent loading indicators
 */
interface ProductsStore {
  // Data state
  products: Product[];
  selectedProduct: Product | null;
  total: number;
  skip: number;
  limit: number;
  searchQuery: string;
  selectedCategory: string; // Empty string = "All Categories"
  categories: string[];

  // UI state
  isLoading: boolean;
  isLoadingProduct: boolean;
  isLoadingCategories: boolean;
  error: string | null;

  // Cache state
  // Key format examples:
  // - "products_0_12" for paginated list
  // - "search_products_laptop" for search results
  // - "category_smartphones" for category filter
  // - "product_5" for individual product
  // - "categories" for categories list
  cache: Record<string, CacheEntry<Product[] | Product | PaginatedResponse<Product> | string[]>>;

  // Actions
  fetchProducts: (skip?: number, limit?: number) => Promise<void>;
  searchProducts: (query: string) => Promise<void>;
  fetchProductsByCategory: (category: string) => Promise<void>;
  fetchCategories: () => Promise<void>;
  fetchProductById: (id: number) => Promise<void>;
  setSkip: (skip: number) => void;
  setLimit: (limit: number) => void;
  setSelectedCategory: (category: string) => void;
  clearSelectedProduct: () => void;
  clearError: () => void;
  invalidateCache: () => void;
}

// Cache TTL: 5 minutes in milliseconds
const CACHE_TTL = 5 * 60 * 1000;

/**
 * Helper: Check if cache entry is still valid
 */
const isCacheValid = (entry: CacheEntry<unknown> | undefined): boolean => {
  if (!entry) return false;
  return Date.now() - entry.timestamp < CACHE_TTL;
};

export const useProductsStore = create<ProductsStore>()(
  immer((set, get) => ({
    // Initial state
    products: [],
    selectedProduct: null,
    total: 0,
    skip: 0,
    limit: 12, // Default: 12 products per page (works well for 3-4 column grid)
    searchQuery: '',
    selectedCategory: '', // Empty = all categories
    categories: [],
    isLoading: false,
    isLoadingProduct: false,
    isLoadingCategories: false,
    error: null,
    cache: {},

    /**
     * Fetch Products (Paginated List)
     * 
     * Cache-then-network strategy:
     * 1. Check cache first
     * 2. If valid cache exists, use it immediately
     * 3. If no cache or expired, fetch from API
     * 4. Update cache with new data
     * 
     * Why limit=12 default?
     * - Grid layout typically shows 3-4 columns
     * - 12 products = 3-4 rows, good viewport coverage
     * - Not too many (overwhelming), not too few (lots of pagination)
     */
    fetchProducts: async (skip = 0, limit = 12) => {
      const cacheKey = `products_${skip}_${limit}`;
      const cachedEntry = get().cache[cacheKey];

      // Check cache first
      if (isCacheValid(cachedEntry)) {
        const cachedData = cachedEntry.data as PaginatedResponse<Product>;
        set((state) => {
          state.products = cachedData.products ?? [];
          state.total = cachedData.total;
          state.skip = cachedData.skip;
          state.limit = cachedData.limit;
          state.searchQuery = ''; // Clear search
          state.selectedCategory = ''; // Clear category filter
        });
        return;
      }

      // Cache miss or expired, fetch from API
      set((state) => {
        state.isLoading = true;
        state.error = null;
      });

      try {
        const data = await getProducts(limit, skip);

        set((state) => {
          state.products = data.products ?? [];
          state.total = data.total;
          state.skip = data.skip;
          state.limit = data.limit;
          state.searchQuery = '';
          state.selectedCategory = '';

          // Update cache
          state.cache[cacheKey] = {
            data,
            timestamp: Date.now(),
          };
        });
      } catch (error) {
        const errorMessage =
          (error as { message?: string }).message || 'Failed to fetch products. Please try again.';

        set((state) => {
          state.error = errorMessage;
        });
      } finally {
        set((state) => {
          state.isLoading = false;
        });
      }
    },

    /**
     * Search Products
     * 
     * Why separate from fetchProducts?
     * - Different API endpoint (/products/search vs /products)
     * - Different cache key strategy (query-based)
     * - Resets pagination and category filter
     * 
     * Search takes precedence over category filter
     * Why? User intent is clear: "show me products matching X"
     */
    searchProducts: async (query: string) => {
      // Empty query = fetch all products instead
      if (!query.trim()) {
        get().fetchProducts();
        return;
      }

      const cacheKey = `search_products_${query}`;
      const cachedEntry = get().cache[cacheKey];

      // Check cache
      if (isCacheValid(cachedEntry)) {
        const cachedData = cachedEntry.data as PaginatedResponse<Product>;
        set((state) => {
          state.products = cachedData.products ?? [];
          state.total = cachedData.total;
          state.skip = 0;
          state.searchQuery = query;
          state.selectedCategory = ''; // Clear category when searching
        });
        return;
      }

      // Fetch from API
      set((state) => {
        state.isLoading = true;
        state.error = null;
        state.searchQuery = query;
      });

      try {
        const data = await searchProductsApi(query, get().limit, 0);

        set((state) => {
          state.products = data.products ?? [];
          state.total = data.total;
          state.skip = 0;
          state.selectedCategory = ''; // Clear category filter

          // Cache search results
          state.cache[cacheKey] = {
            data,
            timestamp: Date.now(),
          };
        });
      } catch (error) {
        const errorMessage =
          (error as { message?: string }).message || 'Search failed. Please try again.';

        set((state) => {
          state.error = errorMessage;
        });
      } finally {
        set((state) => {
          state.isLoading = false;
        });
      }
    },

    /**
     * Fetch Products by Category
     * 
     * Why separate action?
     * - Different API endpoint (/products/category/{category})
     * - Category filter is common e-commerce pattern
     * - Allows combining with pagination later
     * 
     * Empty category = fetch all products
     * Why? Provides "All Categories" option in UI
     */
    fetchProductsByCategory: async (category: string) => {
      // Empty category = fetch all products
      if (!category.trim()) {
        get().fetchProducts();
        return;
      }

      const cacheKey = `category_${category}`;
      const cachedEntry = get().cache[cacheKey];

      // Check cache
      if (isCacheValid(cachedEntry)) {
        const cachedData = cachedEntry.data as PaginatedResponse<Product>;
        set((state) => {
          state.products = cachedData.products ?? [];
          state.total = cachedData.total;
          state.skip = 0;
          state.selectedCategory = category;
          state.searchQuery = ''; // Clear search when filtering by category
        });
        return;
      }

      // Fetch from API
      set((state) => {
        state.isLoading = true;
        state.error = null;
        state.selectedCategory = category;
      });

      try {
        // DummyJSON category endpoint returns all products in category
        // No pagination params, so we get full list
        const { data } = await axiosInstance.get(`/products/category/${category}`);

        set((state) => {
          state.products = data.products ?? [];
          state.total = data.total ?? data.products?.length ?? 0;
          state.skip = 0;
          state.searchQuery = ''; // Clear search

          // Cache category results
          state.cache[cacheKey] = {
            data,
            timestamp: Date.now(),
          };
        });
      } catch (error) {
        const errorMessage =
          (error as { message?: string }).message || 'Failed to fetch category products. Please try again.';

        set((state) => {
          state.error = errorMessage;
        });
      } finally {
        set((state) => {
          state.isLoading = false;
        });
      }
    },

    /**
     * Fetch Categories List
     * 
     * Why separate action?
     * - Categories are static (rarely change)
     * - Fetched once on app start or first products page visit
     * - Separate loading state prevents blocking product list
     * 
     * Cache key: "categories" (singular, no params)
     * Why aggressive caching?
     * - Categories almost never change
     * - Small payload (~20 strings)
     * - Can cache for entire session
     */
    fetchCategories: async () => {
      const cacheKey = 'categories';
      const cachedEntry = get().cache[cacheKey];

      // Check cache
      if (isCacheValid(cachedEntry)) {
        set((state) => {
          state.categories = cachedEntry.data as string[];
        });
        return;
      }

      // Fetch from API
      set((state) => {
        state.isLoadingCategories = true;
        state.error = null;
      });

      try {
        // DummyJSON returns array of category strings
        const { data } = await axiosInstance.get('/products/categories');

        set((state) => {
          state.categories = data;

          // Cache categories
          state.cache[cacheKey] = {
            data,
            timestamp: Date.now(),
          };
        });
      } catch (error) {
        const errorMessage =
          (error as { message?: string }).message || 'Failed to fetch categories. Please try again.';

        set((state) => {
          state.error = errorMessage;
        });
      } finally {
        set((state) => {
          state.isLoadingCategories = false;
        });
      }
    },

    /**
     * Fetch Product by ID (Detail Page)
     * 
     * Why separate loading state (isLoadingProduct)?
     * - User navigates from grid to detail page
     * - Grid should stay visible while detail loads
     * - Prevents jarring "everything disappears" UX
     * 
     * Cache key: "product_{id}"
     * Why cache individual products?
     * - User might visit same product multiple times
     * - Detail page has more data (images array, full description)
     * - Reduces redundant API calls significantly
     */
    fetchProductById: async (id: number) => {
      const cacheKey = `product_${id}`;
      const cachedEntry = get().cache[cacheKey];

      // Check cache
      if (isCacheValid(cachedEntry)) {
        set((state) => {
          state.selectedProduct = cachedEntry.data as Product;
        });
        return;
      }

      // Fetch from API
      set((state) => {
        state.isLoadingProduct = true;
        state.error = null;
      });

      try {
        const product = await getProductById(id);

        set((state) => {
          state.selectedProduct = product;

          // Cache product data
          state.cache[cacheKey] = {
            data: product,
            timestamp: Date.now(),
          };
        });
      } catch (error) {
        const errorMessage =
          (error as { message?: string }).message || 'Failed to load product details. Please try again.';

        set((state) => {
          state.error = errorMessage;
          state.selectedProduct = null; // Clear on error
        });
      } finally {
        set((state) => {
          state.isLoadingProduct = false;
        });
      }
    },

    /**
     * Set Skip (Pagination)
     * 
     * Why separate action?
     * - Allows updating pagination without re-fetching
     * - Component can update skip, then call appropriate fetch
     * - Gives component control over fetch timing
     */
    setSkip: (skip: number) => {
      set((state) => {
        state.skip = skip;
      });
    },

    /**
     * Set Limit (Page Size)
     * 
     * Why allow changing limit?
     * - User preference (12, 24, 48 per page)
     * - Different views might need different limits
     * - Grid vs list might have different optimal sizes
     */
    setLimit: (limit: number) => {
      set((state) => {
        state.limit = limit;
      });
    },

    /**
     * Set Selected Category
     * 
     * Why reset skip to 0?
     * - New category = new result set
     * - User expects to see page 1 of new category
     * - Prevents "page 5 of 2 pages" edge case
     * 
     * Note: This only updates state, doesn't fetch
     * Component should call fetchProductsByCategory after
     */
    setSelectedCategory: (category: string) => {
      set((state) => {
        state.selectedCategory = category;
        state.skip = 0; // Reset pagination on category change
      });
    },

    /**
     * Clear Selected Product
     * 
     * Why needed?
     * - Clean up when leaving detail page
     * - Prevents stale data showing briefly on next visit
     * - Memory management (product objects can be large with images array)
     */
    clearSelectedProduct: () => {
      set((state) => {
        state.selectedProduct = null;
      });
    },

    /**
     * Clear Error
     * 
     * Why separate action?
     * - User dismisses error alert
     * - Retry button clears error before new attempt
     * - Prevents error from persisting across actions
     */
    clearError: () => {
      set((state) => {
        state.error = null;
      });
    },

    /**
     * Invalidate Cache (Force Refresh)
     * 
     * Why needed?
     * - User clicks "Refresh" button
     * - After data mutation (if we add edit/delete)
     * - Testing/debugging cache behavior
     * - Admin wants to see latest data immediately
     * 
     * Clears all cache entries, forcing fresh API calls
     */
    invalidateCache: () => {
      set((state) => {
        state.cache = {};
      });
    },
  }))
);
