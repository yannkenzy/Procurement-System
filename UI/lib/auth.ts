import Cookies from 'js-cookie';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar?: string;
}

// Demo credentials for the system
const DEMO_CREDENTIALS = {
  email: 'admin@risa.gov.rw',
  password: 'arc2024'
};

export const mockUser: User = {
  id: '1',
  email: 'admin@risa.gov.rw',
  name: 'RISA Administrator',
  role: 'System Administrator',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face'
};

export const login = async (email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  if (email === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password) {
    const token = btoa(JSON.stringify({ userId: mockUser.id, exp: Date.now() + 24 * 60 * 60 * 1000 }));
    Cookies.set('auth-token', token, { expires: 1 });
    return { success: true, user: mockUser };
  }

  return { success: false, error: 'Invalid credentials' };
};

export const logout = () => {
  Cookies.remove('auth-token');
};

export const getCurrentUser = (): User | null => {
  const token = Cookies.get('auth-token');
  if (!token) return null;

  try {
    const decoded = JSON.parse(atob(token));
    if (decoded.exp < Date.now()) {
      logout();
      return null;
    }
    return mockUser;
  } catch {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  return getCurrentUser() !== null;
};
