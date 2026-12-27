# 4. Redis Caching

### Concept: Cache-Aside Pattern

Caching means storing a temporary copy of frequently accessed data in Redis so the application does not need to query the database every time.

Redis is useful for caching because it stores data in memory, allowing fast reads.

### Why do we need caching?

Imagine an application has a product API.

Every time a user requests product information, the application queries MongoDB.

If the same product is requested repeatedly, the database performs the same work again and again.

Redis helps avoid these repeated database queries.

### How it works

1. Client requests product information.
2. Express checks Redis for the product.
3. If the data exists, Redis returns it.
4. If the data does not exist, the application queries MongoDB.
5. The application stores the result in Redis with an expiration time.
6. The result is returned to the client.

### Data Flow

```text
       Client Request
             |
             v
        Express API
             |
             v
       Check Redis
          /    \
         /      \
      Found    Not Found
        |          |
        v          v
   Return Data   Query MongoDB
                   |
                   v
              Store in Redis
                   |
                   v
               Return Data
```

### Important Concepts

**1. Cache Hit**

The requested data already exists in Redis.

The application returns the cached data without querying the database.

**2. Cache Miss**

The requested data does not exist in Redis.

The application fetches it from the database and stores it in Redis.

**3. TTL (Time To Live)**

TTL determines how long cached data remains in Redis.

Example:

```redis
SET product:101 '{"name":"Laptop","price":50000}' EX 60
```

The cached product expires after 60 seconds.

**4. Cache Invalidation**

What happens when the product changes in MongoDB?

The old cached data may become outdated.

One simple solution is to delete the corresponding Redis key after updating the database.

```redis
DEL product:101
```

The next request fetches fresh data from MongoDB and caches it again.

### What you learn

- Why caching is needed.
- Cache-aside pattern.
- Cache hit and cache miss.
- Redis GET and SET.
- TTL and expiration.
- Cache invalidation.
- Reducing repeated database queries.

### Real-world use cases

- Product details.
- User profiles.
- Frequently accessed API responses.
- Dashboard statistics.
- External API responses.

**Important:** Redis cache should generally not replace your permanent database. MongoDB or PostgreSQL remains the source of truth.

---



