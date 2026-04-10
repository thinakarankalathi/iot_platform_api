# IoT Platform — Full-Stack Industrial Monitoring System

A production-ready IoT monitoring platform built with **React + TypeScript**, **.NET 8 Core**, and **SQL Server**.

---

## Architecture Overview

```
iot-platform/
├── backend/                  # .NET 8 Web API
│   ├── Controllers/          # REST API endpoints
│   ├── Data/                 # EF Core DbContext + SQL schema
│   ├── DTOs/                 # Request/response models
│   ├── Hubs/                 # SignalR real-time hub
│   ├── Models/               # Entity models
│   ├── Services/             # Business logic
│   ├── Program.cs            # App entry point & DI
│   └── appsettings.json      # Configuration
│
└── frontend/                 # React 18 + TypeScript
    └── src/
        ├── components/
        │   ├── charts/       # LiveChart, HistoricalChart
        │   └── layout/       # Sidebar navigation
        ├── context/          # Zustand auth store
        ├── hooks/            # useSignalR, useLiveParameter
        ├── pages/
        │   ├── auth/         # Login, Register, Forgot/Reset Password
        │   ├── admin/        # User role management
        │   ├── config/       # Stations, Devices, Parameters
        │   ├── dashboard/    # Custom widget dashboards
        │   ├── historical/   # Historical data viewer
        │   └── reports/      # CSV export with filters
        ├── services/         # Axios API client
        └── types/            # TypeScript interfaces
```

---

## Features

| Feature | Description |
|---|---|
| **Authentication** | JWT-based login, register, forgot/reset password |
| **Role-Based Access** | Admin (full access) · Operator (view-only) |
| **Admin Panel** | Assign/revoke roles across users |
| **Configuration** | Manage stations → devices → parameters hierarchy |
| **Live Data** | Real-time line charts via SignalR WebSocket |
| **Historical Data** | Date-range query with brush-scroll zoom |
| **Custom Dashboard** | Build per-user dashboards with live widget panels |
| **Reports** | CSV download with station/device/date filters |
| **Device API** | REST ingest endpoint for hardware devices (single + batch) |

---

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [SQL Server](https://www.microsoft.com/en-us/sql-server) (or SQL Server Express / LocalDB)
- [Node.js 18+](https://nodejs.org/)

---

## Backend Setup

### 1. Configure the connection string

Edit `backend/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=IotPlatform;Trusted_Connection=True;TrustServerCertificate=True;"
  },
  "Jwt": {
    "Key": "CHANGE_THIS_TO_A_STRONG_SECRET_AT_LEAST_32_CHARS",
    "Issuer": "IotPlatform",
    "Audience": "IotPlatform"
  }
}
```

For SQL Server with username/password:
```
Server=localhost;Database=IotPlatform;User Id=sa;Password=YourPass;TrustServerCertificate=True;
```

### 2. Run the API

```bash
cd backend
dotnet restore
dotnet run
```

The API starts at `http://localhost:5000`. On first run, EF Core auto-creates the database schema.

> Swagger UI is available at: `http://localhost:5000/swagger`

### 3. Create the first Admin user

After registering via the UI (or API), promote a user to Admin using SQL:

```sql
USE IotPlatform;

-- Find user ID
SELECT Id, Email FROM Users;

-- Assign Admin role (RoleId=1)
INSERT INTO UserRoles (UserId, RoleId, AssignedAt)
VALUES ('<user-guid-here>', 1, GETUTCDATE());
```

---

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:3000`. Vite proxies `/api` and `/hubs` to the backend automatically.

---

## Device Data Ingestion API

Hardware devices send data to the REST endpoint — **no authentication required** (add API key middleware for production):

### Single data point

```http
POST /api/data/ingest
Content-Type: application/json

{
  "deviceId": "DEVICE-001",
  "parameterId": "TEMP-001",
  "value": 23.5,
  "timestamp": "2024-03-01T10:00:00Z"   // optional, defaults to now
}
```

### Batch ingest

```http
POST /api/data/ingest/batch
Content-Type: application/json

[
  { "deviceId": "DEVICE-001", "parameterId": "TEMP-001", "value": 23.5 },
  { "deviceId": "DEVICE-001", "parameterId": "HUM-001",  "value": 65.2 },
  { "deviceId": "DEVICE-002", "parameterId": "PRES-001", "value": 1013.2 }
]
```

> `deviceId` and `parameterId` must match the string IDs configured via the Configuration page.

---

## SignalR Real-Time Events

The frontend connects to `wss://localhost:5000/hubs/sensor` (JWT auth).

| Client → Server | Description |
|---|---|
| `SubscribeToParameter(parameterId)` | Start receiving updates for a parameter |
| `UnsubscribeFromParameter(parameterId)` | Stop receiving updates |
| `SubscribeToStation(stationId)` | Subscribe to all updates for a station |

| Server → Client | Payload |
|---|---|
| `NewDataPoint` | `{ parameterId, parameterName, unit, timestamp, value }` |
| `StationDataPoint` | `{ stationId, deviceId, parameterId, timestamp, value }` |

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/register` | — | Register |
| POST | `/api/auth/forgot-password` | — | Request reset email |
| POST | `/api/auth/reset-password` | — | Reset with token |
| GET | `/api/auth/me` | ✓ | Current user info |

### Admin (Admin role only)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/users` | List all users with roles |
| GET | `/api/admin/roles` | List roles |
| POST | `/api/admin/assign-role` | `{ userId, roleName }` |
| POST | `/api/admin/revoke-role` | `{ userId, roleName }` |

### Configuration
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/stations` | ✓ | All stations with devices/parameters |
| POST | `/api/stations` | Admin | Create station |
| PUT | `/api/stations/{id}` | Admin | Update station |
| DELETE | `/api/stations/{id}` | Admin | Delete station |
| POST | `/api/devices` | Admin | Create device |
| PUT | `/api/devices/{id}` | Admin | Update device |
| DELETE | `/api/devices/{id}` | Admin | Delete device |
| GET | `/api/parameters` | ✓ | All parameters |
| POST | `/api/parameters` | Admin | Create parameter |
| DELETE | `/api/parameters/{id}` | Admin | Delete parameter |

### Data
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/data/ingest` | — | Ingest single point |
| POST | `/api/data/ingest/batch` | — | Ingest multiple points |
| GET | `/api/data/live/{parameterId}?lastN=100` | ✓ | Latest N readings |
| GET | `/api/data/historical/{parameterId}?from=&to=` | ✓ | Historical range |

### Reports & Dashboards
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/reports/csv` | ✓ | Download CSV report |
| GET | `/api/dashboards` | ✓ | My dashboards |
| POST | `/api/dashboards` | ✓ | Create dashboard |
| POST | `/api/dashboards/{id}/widgets` | ✓ | Add widget |
| PUT | `/api/dashboards/{id}/widgets/{wId}` | ✓ | Update widget |
| DELETE | `/api/dashboards/{id}/widgets/{wId}` | ✓ | Remove widget |

---

## Production Checklist

- [ ] Change JWT secret key in `appsettings.json`
- [ ] Add API key authentication on the `/api/data/ingest` endpoints
- [ ] Enable HTTPS (add SSL certificate)
- [ ] Add rate limiting (use `AspNetCoreRateLimit`)
- [ ] Add email service for forgot-password (SMTP/SendGrid)
- [ ] Configure SQL Server with strong credentials
- [ ] Set up SignalR scale-out with Redis (for multi-instance deployments)
- [ ] Set `ASPNETCORE_ENVIRONMENT=Production`
- [ ] Add SensorData archival/pruning strategy for large datasets
- [ ] Add EF Core migrations (`dotnet ef migrations add Initial`)

---

## Simulating Device Data (Dev/Test)

Use this script to simulate incoming sensor data:

```bash
# Simulate a temperature sensor sending data every 2 seconds
while true; do
  VALUE=$(awk 'BEGIN{printf "%.2f", 20 + rand() * 10}')
  curl -s -X POST http://localhost:5000/api/data/ingest \
    -H "Content-Type: application/json" \
    -d "{\"deviceId\":\"DEVICE-001\",\"parameterId\":\"TEMP-001\",\"value\":$VALUE}"
  echo " → $VALUE"
  sleep 2
done
```

Or using PowerShell:

```powershell
while ($true) {
  $value = [math]::Round((Get-Random -Minimum 200 -Maximum 300) / 10.0, 2)
  $body = @{ deviceId="DEVICE-001"; parameterId="TEMP-001"; value=$value } | ConvertTo-Json
  Invoke-RestMethod -Uri "http://localhost:5000/api/data/ingest" -Method POST -Body $body -ContentType "application/json"
  Write-Host "Sent: $value"
  Start-Sleep -Seconds 2
}
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Recharts, Zustand, React Router v6 |
| Real-time | SignalR (WebSocket) |
| Backend | .NET 8 ASP.NET Core Web API |
| Database | SQL Server + Entity Framework Core 8 |
| Auth | JWT Bearer tokens, BCrypt password hashing |
| CSV Export | CsvHelper |
| API Docs | Swagger / OpenAPI |
