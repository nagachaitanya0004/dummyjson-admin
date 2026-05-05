import type { NextAuthOptions, User } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'DummyJSON Admin',
      credentials: {
        username: {
          label: 'Username',
          type: 'text',
          placeholder: 'emilys',
        },
        password: {
          label: 'Password',
          type: 'password',
          placeholder: 'emilyspass',
        },
      },
      async authorize(credentials): Promise<User | null> {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        try {
          const response = await fetch('https://dummyjson.com/auth/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              username: credentials.username,
              password: credentials.password,
              expiresInMins: 60,
            }),
          });

          if (!response.ok) {
            return null;
          }

          const data = await response.json();

          return {
            id: String(data.id),
            name: `${data.firstName} ${data.lastName}`,
            email: data.email,
            image: data.image,
            token: data.token,
            username: data.username,
            firstName: data.firstName,
            lastName: data.lastName,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (trigger === 'signIn' && user) {
        token.accessToken = (user as { token?: string }).token || '';
        token.userId = user.id;
        token.username = (user as { username?: string }).username || '';
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { token?: string }).token = (token.accessToken as string) || '';
        (session.user as { id?: string }).id = (token.userId as string) || '';
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt' as const,
    maxAge: 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
};
