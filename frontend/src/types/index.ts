export interface User {
  id: string;
  email: string;
  username: string;
  isActive: boolean;
  roles: string[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Station {
  id: string;
  name: string;
  description?: string;
  location?: string;
  isActive: boolean;
  devices: Device[];
}

export interface Device {
  id: string;
  deviceId: string;
  deviceName: string;
  stationId: string;
  isActive: boolean;
  parameters: Parameter[];
}

export interface Parameter {
  id: string;
  parameterId: string;
  parameterName: string;
  unit: string;
  deviceId: string;
  isActive: boolean;
}

export interface SensorDataPoint {
  timestamp: string;
  value: number;
}

export interface SensorDataResponse {
  parameterId: string;
  parameterName: string;
  unit: string;
  data: SensorDataPoint[];
}

export interface DashboardWidget {
  id: string;
  parameterId: string;
  parameterName: string;
  unit: string;
  title?: string;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
}

export interface Dashboard {
  id: string;
  name: string;
  widgets: DashboardWidget[];
}

export type Role = 'Admin' | 'Operator';

export interface DeviceAuthKey {
  id: string;
  deviceDbId: string;
  deviceName: string;
  deviceStringId: string;
  stationName: string;
  keyPrefix: string;       // first 8 chars only — full key never returned after creation
  isActive: boolean;
  createdAt: string;
  lastUsedAt?: string;
  description?: string;
}

export interface DeviceAuthKeyCreated {
  id: string;
  fullApiKey: string;      // returned ONCE at creation
  keyPrefix: string;
  deviceName: string;
  deviceStringId: string;
  stationName: string;
  createdAt: string;
  description?: string;
}
