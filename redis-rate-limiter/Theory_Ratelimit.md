# 5. Redis Rate Limiting

### Concept: Request Counting + TTL

Rate limiting controls how many requests a client can make within a specific time period.

It protects APIs from excessive requests, accidental traffic spikes, and abuse.

### Why do we need rate limiting?

Imagine a login API.

A client continuously sends login requests.

Without rate limiting, an attacker could make thousands of attempts, putting unnecessary load on the server and increasing the risk of password guessing.

Redis can maintain a shared request counter for each client.

### How it works

For example:

Maximum 5 requests per minute per IP address.

1. Client sends an API request.
2. Express identifies the client's IP address.
3. Redis checks the request counter.
4. Redis increments the counter.
5. If the counter is within the limit, the request is allowed.
6. If the counter exceeds the limit, the request is rejected.
7. The counter expires when its time window ends.

### Redis Commands

| Command | Purpose |
|---|---|
| INCR | Increment request counter |
| EXPIRE | Set counter expiration |
| TTL | Check remaining time |
| GET | Read current counter |
| DEL | Delete counter |

### Example

Suppose the client IP is `192.168.1.10`.

Redis key:

```redis
INCR rate:192.168.1.10
```

Set a 60-second expiration on the first request:

```redis
EXPIRE rate:192.168.1.10 60
```

The counter increases with every request.

Example:

| Request | Counter | Result |
|---|---:|---|
| 1 | 1 | Allowed |
| 2 | 2 | Allowed |
| 3 | 3 | Allowed |
| 4 | 4 | Allowed |
| 5 | 5 | Allowed |
| 6 | 6 | Blocked |

The API should respond with:

```json
{
  "message": "Too many requests"
}
```

HTTP status code:

```text
429 Too Many Requests
```

### Data Flow

```text
       Client Request
             |
             v
        Express API
             |
             v
        Get Client IP
             |
             v
       Redis INCR
             |
             v
       Check Counter
          /    \
         /      \
    Within      Exceeded
     Limit       Limit
       |           |
       v           v
    Allow       HTTP 429
    Request     Rejected
```

### What you learn

- What rate limiting is.
- Why APIs need request limits.
- Redis INCR.
- Redis EXPIRE.
- TTL-based counters.
- Per-IP request tracking.
- HTTP 429 responses.
- Redis as a shared counter across multiple server instances.

### Real-world use cases

- Login APIs.
- OTP generation APIs.
- Password reset APIs.
- Public APIs.
- Payment endpoints.
- Preventing excessive requests.

**Important:** This example describes a basic fixed-window counter. A simple implementation must set the expiration only when the counter is first created. In production, incrementing and setting the expiration should be performed atomically to avoid race conditions. Also configure trusted proxy handling correctly when identifying client IPs.

---
