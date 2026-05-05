import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface User {
    id: string;
    name: string;
    email: string;
    image: string;
    token: string;
    username: string;
    firstName: string;
    lastName: string;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      image: string;
      token: string;
      username: string;
      firstName: string;
      lastName: string;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    accessToken: string;
    username: string;
    firstName: string;
    lastName: string;
    image: string;
  }
}
