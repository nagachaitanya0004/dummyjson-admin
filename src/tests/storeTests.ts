/**
 * Store Integration Test
 * Run in browser console: window.storeTests.runAllTests()
 */

import { useAuthStore } from '@/store/authStore';
import { useUsersStore } from '@/store/usersStore';
import { useProductsStore } from '@/store/productsStore';

export function testStoresAccessible() {
  console.log('Test 1: Checking store accessibility...');
  const authState = useAuthStore.getState();
  const usersState = useUsersStore.getState();
  const productsState = useProductsStore.getState();
  console.assert(authState !== undefined, 'authStore accessible');
  console.assert(usersState !== undefined, 'usersStore accessible');
  console.assert(productsState !== undefined, 'productsStore accessible');
  console.log('✓ All stores accessible');
}

export function testInitialState() {
  console.log('Test 2: Checking initial state...');
  const authState = useAuthStore.getState();
  console.assert(authState.user === null, 'Initial user null');
  console.assert(authState.isAuthenticated === false, 'Initial isAuthenticated false');
  
  const usersState = useUsersStore.getState();
  console.assert(Array.isArray(usersState.users), 'users is array');
  console.assert(usersState.limit === 10, 'Default limit 10');
  
  const productsState = useProductsStore.getState();
  console.assert(productsState.limit === 12, 'Default limit 12');
  console.log('✓ Initial state correct');
}

export async function runAllTests() {
  console.log('=== Store Tests ===\n');
  testStoresAccessible();
  testInitialState();
  console.log('\n=== Tests Complete ===');
}

if (typeof window !== 'undefined') {
  (window as Window & { storeTests?: unknown }).storeTests = { runAllTests, testStoresAccessible, testInitialState };
}
