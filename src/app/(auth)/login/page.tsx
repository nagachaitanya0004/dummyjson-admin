import type { Metadata } from 'next';
import LoginPage from '@/components/auth/LoginPage';

export const metadata: Metadata = {
  title: 'Login | DummyJSON Admin',
  description: 'Sign in to access the DummyJSON Admin Portal',
};

export default function Login() {
  return <LoginPage />;
}
