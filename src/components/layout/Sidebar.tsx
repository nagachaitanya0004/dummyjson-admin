'use client';

import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
  Divider,
  Badge,
  useMediaQuery,
  useTheme,
  alpha,
} from '@mui/material';
import {
  DashboardOutlined,
  PeopleOutlined,
  ShoppingBagOutlined,
  LogoutOutlined,
} from '@mui/icons-material';
import Link from 'next/link';
import { useUsersStore } from '@/store/usersStore';
import { useProductsStore } from '@/store/productsStore';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { label: 'Dashboard', icon: DashboardOutlined, href: '/dashboard' },
  { label: 'Users', icon: PeopleOutlined, href: '/users', showUsersBadge: true },
  { label: 'Products', icon: ShoppingBagOutlined, href: '/products', showProductsBadge: true },
];

export default function Sidebar({ open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { data: session } = useSession();
  const usersTotal = useUsersStore((state) => state.total);
  const productsTotal = useProductsStore((state) => state.total);

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo Section */}
      <Box
        sx={{
          bgcolor: 'primary.dark',
          p: 3,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <DashboardOutlined sx={{ color: 'white', fontSize: 32 }} />
        <Typography variant="h6" sx={{ color: 'white', fontWeight: 700 }}>
          DummyJSON Admin
        </Typography>
      </Box>

      {/* Navigation */}
      <List sx={{ flex: 1, p: 2 }}>
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;
          let badgeContent: number | undefined;

          if (item.showUsersBadge && usersTotal > 0) badgeContent = usersTotal;
          if (item.showProductsBadge && productsTotal > 0) badgeContent = productsTotal;

          return (
            <ListItemButton
              key={item.href}
              component={Link}
              href={item.href}
              onClick={isMobile ? onClose : undefined}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                ...(isActive && {
                  bgcolor: 'primary.main',
                  color: 'white',
                  '&:hover': {
                    bgcolor: 'primary.dark',
                  },
                  '& .MuiListItemIcon-root': {
                    color: 'white',
                  },
                }),
                ...(!isActive && {
                  '&:hover': {
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                  },
                }),
              }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                {badgeContent ? (
                  <Badge badgeContent={badgeContent} color="secondary" max={999}>
                    <Icon />
                  </Badge>
                ) : (
                  <Icon />
                )}
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          );
        })}
      </List>

      {/* User Section */}
      <Box>
        <Divider />
        <Box sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <Avatar
              src={session?.user?.image || undefined}
              sx={{ width: 40, height: 40 }}
            >
              {getInitials(session?.user?.name)}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                {session?.user?.name || 'User'}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {session?.user?.email || ''}
              </Typography>
            </Box>
          </Box>
          <ListItemButton
            onClick={() => signOut({ callbackUrl: '/login' })}
            sx={{
              borderRadius: 2,
              color: 'error.main',
              '&:hover': {
                bgcolor: alpha(theme.palette.error.main, 0.08),
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: 'error.main' }}>
              <LogoutOutlined />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItemButton>
        </Box>
      </Box>
    </Box>
  );

  return (
    <>
      {isMobile ? (
        <Drawer
          variant="temporary"
          open={open}
          onClose={onClose}
          ModalProps={{ keepMounted: true }}
          sx={{
            '& .MuiDrawer-paper': {
              width: 260,
              boxSizing: 'border-box',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: 260,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: 260,
              boxSizing: 'border-box',
              borderRight: '1px solid',
              borderColor: 'divider',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}
    </>
  );
}
