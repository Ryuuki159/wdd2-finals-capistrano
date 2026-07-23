# Health-Check API Contract

**Endpoint**: `GET /health`

**Purpose**: Verify the backend server is running and responsive.

## Request

| Property | Value |
|----------|-------|
| Method | `GET` |
| Path | `/health` |
| Headers | None required |

## Response: 200 OK

```json
{
  "status": "ok",
  "timestamp": "2026-07-23T10:00:00.000Z"
}
```

| Field | Type | Description |
|-------|------|-------------|
| `status` | string | Always `"ok"` when server is healthy |
| `timestamp` | string | ISO 8601 timestamp of the response |

## Behavior

- No authentication required
- No database connection required
- Returns 200 immediately regardless of other service health
- Used for load balancer health checks and deployment verification
