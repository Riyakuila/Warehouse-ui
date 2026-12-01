import type {
  AuditorDashboardData,
  Role,
  Shuttle,
  StorageLocation,
  User,
} from './types';

const rawBase =
  import.meta.env.VITE_API_BASE_URL ||
  (typeof __API_BASE_URL__ !== 'undefined' ? __API_BASE_URL__ : 'http://127.0.0.1:8000');

export const API_BASE_URL = rawBase.replace(/\/+$/, '');

export function getToken(): string | null {
  return localStorage.getItem('wms_token');
}

export function setToken(token: string | null): void {
  if (token) {
    localStorage.setItem('wms_token', token);
  } else {
    localStorage.removeItem('wms_token');
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message =
      data.detail ||
      (typeof data === 'object' && Object.values(data).flat().join(' ')) ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data as T;
}

export const api = {
  login: (username: string, password: string) =>
    request<{ access: string; refresh: string; user: User }>('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  me: () => request<User>('/api/auth/me/'),

  getMap: () => request<{ locations: StorageLocation[] }>('/api/warehouse/map/'),

  loadPallet: (payload: {
    pallet_number: string;
    barcode: string;
    item_name: string;
    quantity: number;
    location_code: string;
  }) =>
    request<{ message: string }>('/api/warehouse/load/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  unloadPallet: (location_code: string) =>
    request<{ message: string }>('/api/warehouse/unload/', {
      method: 'POST',
      body: JSON.stringify({ location_code }),
    }),

  getShuttle: () => request<Shuttle>('/api/shuttle/'),

  getAuditorDashboard: () =>
    request<AuditorDashboardData>('/api/auditor/dashboard/'),

  getUsers: () => request<{ users: User[] }>('/api/admin/users/'),

  createUser: (payload: { username: string; password: string; role: Role }) =>
    request<User>('/api/admin/users/', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateUser: (
    userId: number,
    payload: { role?: Role; is_active?: boolean; password?: string }
  ) =>
    request<User>(`/api/admin/users/${userId}/`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteUser: (userId: number) =>
    request<void>(`/api/admin/users/${userId}/`, {
      method: 'DELETE',
    }),
};