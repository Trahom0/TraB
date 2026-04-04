# API Specification for Guardian-Orphan-Sponsor Management System

## Base URL
`http://localhost:3000/api`

## Authentication
All endpoints except `/auth/login` require JWT token in header:

```
Authorization: Bearer <token>
```

## Endpoints

### Authentication
- `POST /auth/login` - Login
- `POST /auth/logout` - Logout
- `POST /auth/refresh` - Refresh token

### Guardians
- `GET /guardians` - List guardians (supports pagination & filters)
- `POST /guardians` - Create guardian
- `GET /guardians/:id` - Get guardian details
- `PUT /guardians/:id` - Update guardian
- `DELETE /guardians/:id` - Delete guardian
- `GET /guardians/:id/orphans` - Get guardian's orphans

### Orphans
- `GET /orphans` - List orphans
- `POST /orphans` - Create orphan
- `GET /orphans/:id` - Get orphan details
- `PUT /orphans/:id` - Update orphan
- `DELETE /orphans/:id` - Delete orphan

### Sponsors
- `GET /sponsors` - List sponsors
- `POST /sponsors` - Create sponsor
- `GET /sponsors/:id` - Get sponsor details
- `PUT /sponsors/:id` - Update sponsor
- `DELETE /sponsors/:id` - Delete sponsor

### Sponsorships
- `GET /sponsorships` - List sponsorships
- `POST /sponsorships` - Create sponsorship
- `GET /sponsorships/:id` - Get sponsorship details
- `PUT /sponsorships/:id` - Update sponsorship
- `DELETE /sponsorships/:id` - Cancel sponsorship

### Transactions
- `GET /transactions` - List transactions
- `POST /transactions` - Create transaction
- `GET /transactions/:id` - Get transaction details

### Documents
- `POST /upload` - Upload document
- `DELETE /documents/:id` - Delete document
- `GET /documents/:id` - Download document

### Audit Logs
- `GET /audit-logs` - Get audit logs

### Reports
- `POST /reports/guardians/pdf` - Generate guardian report
- `POST /reports/financials/pdf` - Generate financial report

### Export
- `GET /export/guardians` - Export guardians to CSV
- `GET /export/orphans` - Export orphans to CSV
- `GET /export/sponsors` - Export sponsors to CSV
- `GET /export/transactions` - Export transactions to CSV

## Query Parameters (for list endpoints)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `search` - Search term
- `status` - Filter by status
- `city` - Filter by city
- `sortBy` - Field to sort by
- `sortOrder` - asc | desc

## Response Format
```
{
  "success": true,
  "data": {},
  "message": "Optional message"
}
```
