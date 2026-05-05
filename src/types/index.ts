export interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  image: string;
  age: number;
  username: string;
  birthDate: string;
  role: string;
  company: {
    name: string;
    department: string;
    title: string;
  };
  address: {
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  bank: {
    cardType: string;
    cardNumber: string;
    currency: string;
    iban: string;
  };
}

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  token: string;
  image: string;
}

export interface PaginatedResponse<T> {
  users?: T[];
  products?: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface ApiError {
  message: string;
  status: number;
}

export interface UsersState {
  users: User[];
  selectedUser: User | null;
  total: number;
  skip: number;
  limit: number;
  loading: boolean;
  error: ApiError | null;
  searchQuery: string;
}

export interface ProductsState {
  products: Product[];
  selectedProduct: Product | null;
  total: number;
  skip: number;
  limit: number;
  loading: boolean;
  error: ApiError | null;
  searchQuery: string;
}

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  error: ApiError | null;
}
