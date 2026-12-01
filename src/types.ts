export type Role = 'ADMIN' | 'AUDITOR' | 'TECHNICIAN';

export interface User {
  id: number;
  username: string;
  role: Role;
  is_active: boolean;
  date_joined: string;
}

export interface Pallet {
  id: number;
  pallet_number: string;
  barcode: string;
  item_name: string;
  quantity: number;
  location_code: string;
  loaded_by_username: string | null;
  loaded_at: string;
}

export interface StorageLocation {
  id: number;
  code: string;
  row: number;
  col: string;
  is_transfer_point: boolean;
  status: 'TRANSFER' | 'OCCUPIED' | 'FREE';
  pallet: Pallet | null;
}

export interface Shuttle {
  id: number;
  identifier: string;
  status: 'IDLE' | 'ACTIVE' | 'CHARGING' | 'MAINTENANCE';
  battery_percentage: number;
  updated_at: string;
}

export interface OccupancyDay {
  date: string;
  occupied_count: number;
  free_count: number;
}

export interface AuditorDashboardData {
  summary: {
    total_storage: number;
    occupied_count: number;
    free_count: number;
    occupancy_percentage: number;
  };
  history: OccupancyDay[];
  pallets: Pallet[];
}