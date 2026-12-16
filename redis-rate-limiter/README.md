# Redis rate limiter (10 requests per minute per IP, per route)

## Run
    docker run -d -p 6379:6379 --name redis redis   # skip if already running
    npm install
    npm run dev

## Test
    for i in $(seq 1 12); do curl -s -o /dev/null -w "$i -> %{http_code}\n" http://localhost:5000/api/data; done

    curl -i -X POST http://localhost:5000/api/login -H "Content-Type: application/json" \
      -d '{"email":"test@example.com","password":"secret123"}'

## Watch Redis
    docker exec -it redis redis-cli
    KEYS rate:*
    GET rate:data:::1      # the IP part may differ
    TTL rate:data:::1
