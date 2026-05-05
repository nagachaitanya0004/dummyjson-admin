'use client';

import React, { memo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  Typography,
  Chip,
  IconButton,
  Box,
  Skeleton,
} from '@mui/material';
import { VisibilityOutlined, PeopleOutlined } from '@mui/icons-material';
import { User } from '@/types';
import { useRouter } from 'next/navigation';

interface UsersTableProps {
  users: User[];
  isLoading: boolean;
  onRowClick: (id: number) => void;
}

/* UserRow: Memoized table row with custom comparison.
 * Custom comparator: Default React.memo uses shallow equality on props.
 * Since onRowClick is wrapped in useCallback, it's stable. The user object
 * reference only changes when its data changes. This gives us fine-grained
 * control over when individual rows re-render. */
const UserRow = memo(
  ({ user, onRowClick }: { user: User; onRowClick: (id: number) => void }) => {
    const router = useRouter();

    const getInitials = (firstName: string, lastName: string) => {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    };

    return (
      <TableRow
        hover
        onClick={() => onRowClick(user.id)}
        sx={{ cursor: 'pointer' }}
      >
        <TableCell>
          <Avatar src={user.image} sx={{ width: 40, height: 40 }}>
            {getInitials(user.firstName, user.lastName)}
          </Avatar>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {user.firstName} {user.lastName}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            @{user.username}
          </Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2">{user.email}</Typography>
        </TableCell>
        <TableCell>
          <Chip
            label={user.gender}
            size="small"
            color={user.gender === 'male' ? 'primary' : 'secondary'}
            sx={{ textTransform: 'capitalize' }}
          />
        </TableCell>
        <TableCell>
          <Typography variant="body2">{user.phone}</Typography>
        </TableCell>
        <TableCell>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {user.company?.name || '-'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user.company?.department || ''}
          </Typography>
        </TableCell>
        <TableCell>
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/users/${user.id}`);
            }}
          >
            <VisibilityOutlined fontSize="small" />
          </IconButton>
        </TableCell>
      </TableRow>
    );
  },
  (prev, next) => prev.user.id === next.user.id && prev.user === next.user
);

UserRow.displayName = 'UserRow';

/* React.memo: Prevents re-render when parent re-renders but users array reference is stable.
 * In the users page, pagination controls update skip/limit state — without memo, the entire
 * table would re-render on every pagination click even when the data hasn't changed yet.
 * This optimization is critical for large tables where rendering 50+ rows is expensive. */
const UsersTable = memo(function UsersTable({
  users,
  isLoading,
  onRowClick,
}: UsersTableProps) {
  if (isLoading) {
    return (
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
        }}
      >
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Avatar
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Name
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Email
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Gender
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Phone
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Company
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {[1, 2, 3, 4, 5].map((i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton variant="circular" width={40} height={40} />
                </TableCell>
                <TableCell>
                  <Skeleton width="80%" />
                </TableCell>
                <TableCell>
                  <Skeleton width="70%" />
                </TableCell>
                <TableCell>
                  <Skeleton width={60} height={24} sx={{ borderRadius: 3 }} />
                </TableCell>
                <TableCell>
                  <Skeleton width="90%" />
                </TableCell>
                <TableCell>
                  <Skeleton width="85%" />
                </TableCell>
                <TableCell>
                  <Skeleton variant="circular" width={32} height={32} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  if (users.length === 0) {
    return (
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 3,
        }}
      >
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Avatar
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Name
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Email
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Gender
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Phone
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Company
              </TableCell>
              <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell colSpan={7}>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    py: 8,
                  }}
                >
                  <PeopleOutlined
                    sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }}
                  />
                  <Typography variant="h6" color="text.secondary">
                    No users found
                  </Typography>
                  <Typography variant="body2" color="text.disabled">
                    Try adjusting your search or filters
                  </Typography>
                </Box>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  return (
    <TableContainer
      component={Paper}
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 3,
      }}
    >
      <Table stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
              Avatar
            </TableCell>
            <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
              Name
            </TableCell>
            <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
              Email
            </TableCell>
            <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
              Gender
            </TableCell>
            <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
              Phone
            </TableCell>
            <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
              Company
            </TableCell>
            <TableCell sx={{ fontWeight: 600, bgcolor: 'background.default' }}>
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((user) => (
            <UserRow key={user.id} user={user} onRowClick={onRowClick} />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
});

UsersTable.displayName = 'UsersTable';

export default UsersTable;
