'use client';

export const dynamic = 'force-dynamic';

import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Paper,
  Select,
  MenuItem,
  Typography,
  Pagination,
  FormControl,
} from '@mui/material';
import { PeopleOutlined } from '@mui/icons-material';
import { useUsersStore } from '@/store/usersStore';
import UsersTable from '@/components/users/UsersTable';
import PageHeader from '@/components/ui/PageHeader';
import SearchBar from '@/components/ui/SearchBar';
import ErrorAlert from '@/components/ui/ErrorAlert';

export default function UsersPage() {
  const router = useRouter();
  const {
    users,
    total,
    skip,
    limit,
    searchQuery,
    isLoading,
    error,
    fetchUsers,
    searchUsers,
    setSkip,
    setLimit,
  } = useUsersStore();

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
   * function instance across renders, making debounce work correctly.
   * The debounce prevents API spam — without it, typing "john" would trigger 4 API calls. */
  const handleSearch = useCallback(
    (query: string) => {
      // Clear existing timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new timer
      debounceTimerRef.current = setTimeout(async () => {
        if (query.trim()) {
          await searchUsers(query);
        } else {
          await fetchUsers(0, limit);
        }
      }, 400);
    },
    [limit, searchUsers, fetchUsers]
  );

  /* useCallback: Memoizes the page change handler to prevent UsersTable re-renders.
   * Without this, a new function is created on every render, breaking React.memo
   * optimization on UsersTable since onRowClick prop would always be different. */
  const handlePageChange = useCallback(
    (_: unknown, page: number) => {
      const newSkip = (page - 1) * limit;
      setSkip(newSkip);
      if (searchQuery) {
        searchUsers(searchQuery);
      } else {
        fetchUsers(newSkip, limit);
      }
    },
    [limit, searchQuery, setSkip, fetchUsers, searchUsers]
  );

  /* useCallback: Memoizes limit change handler. When user changes rows-per-page,
   * we reset to page 1 and fetch new data. Memoization prevents unnecessary re-renders. */
  const handleLimitChange = useCallback(
    (e: { target: { value: number } }) => {
      const newLimit = e.target.value;
      setLimit(newLimit);
      setSkip(0);
      if (searchQuery) {
        searchUsers(searchQuery);
      } else {
        fetchUsers(0, newLimit);
      }
    },
    [searchQuery, setLimit, setSkip, fetchUsers, searchUsers]
  );

  /* useCallback: Memoizes row click handler for UsersTable.
   * This is critical for React.memo optimization — without it, UsersTable
   * would re-render on every parent render because onRowClick prop changes. */
  const handleRowClick = useCallback(
    (id: number) => {
      router.push(`/users/${id}`);
    },
    [router]
  );

  /* useCallback: Memoizes search input change handler.
   * Prevents creating new function on every render, which would break
   * SearchBar optimization if it were memoized. */
  const handleSearchInputChange = useCallback(
    (value: string) => {
      setSearchInput(value);
      handleSearch(value);
    },
    [handleSearch]
  );

  /* useCallback: Memoizes clear handler for SearchBar. */
  const handleSearchClear = useCallback(() => {
    setSearchInput('');
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    fetchUsers(0, limit);
  }, [limit, fetchUsers]);

  // Initial data fetch on mount
  useEffect(() => {
    if (users.length === 0 && !isLoading) {
      fetchUsers(0, limit);
    }
  }, [users.length, isLoading, fetchUsers, limit]);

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
        icon={<PeopleOutlined sx={{ fontSize: 28 }} />}
        title="Users"
        subtitle="Manage and view all users"
        color="primary"
      />

      {/* Toolbar */}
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
          placeholder="Search users by name..."
        />

        <Box sx={{ flex: 1 }} />

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Rows per page:
          </Typography>
          <FormControl size="small">
            <Select
              value={limit}
              onChange={handleLimitChange}
              sx={{ minWidth: 80 }}
            >
              <MenuItem value={5}>5</MenuItem>
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={20}>20</MenuItem>
              <MenuItem value={50}>50</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Typography variant="body2" color="text.secondary">
          Showing {displayRange.start}–{displayRange.end} of {total}
        </Typography>
      </Paper>

      {/* Error Alert */}
      {error && (
        <Box sx={{ mb: 3 }}>
          <ErrorAlert
            message={error}
            onRetry={() => fetchUsers(skip, limit)}
          />
        </Box>
      )}

      {/* Users Table */}
      <UsersTable
        users={users}
        isLoading={isLoading}
        onRowClick={handleRowClick}
      />

      {/* Pagination */}
      {!isLoading && users.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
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
