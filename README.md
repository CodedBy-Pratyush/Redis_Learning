# Redis Learning Projects

A beginner-friendly collection of practical Redis implementations using Node.js.

This repository covers Redis fundamentals through five small implementations: Banner Management, OTP Service, User Profile Cache, Email Queue, and BullMQ.

The goal is to understand how Redis stores data, how applications communicate with Redis, and how Redis is used in real backend systems.

---

## What is Redis?

Redis is an in-memory data store that stores data in RAM, making data access extremely fast.

It is commonly used for:

- Caching frequently accessed data.
- Storing OTPs and temporary data.
- Managing user sessions.
- Implementing rate limiting.
- Building queues and background job systems.
- Storing counters and real-time application data.

Unlike a traditional database, Redis provides different data structures such as Strings, Hashes, Lists, Sets, and Sorted Sets.

## Project Overview

| Project | Redis Data Structure | Main Concept |
|---|---|---|
| Banner | String | Basic key-value operations |
| OTP | String + TTL | Temporary data and expiration |
| User Profile | String / Hash | Object storage |
| Email Queue | List | Basic queue implementation |
| BullMQ | Redis-backed jobs | Background job processing |

---

# 1. Banner Management

### Concept: Redis String

A banner is a simple example of storing and managing application-wide data in Redis.

Imagine a website displaying a message:

**"Welcome to Chai aur Redis"**

Instead of storing this temporary message in a database, we can store it directly in Redis.

### How it works

We store the banner message using a Redis key.

Example:

```redis
SET app:banner "Welcome to Chai aur Redis"
```

Redis stores the message as a String.

### Redis Operations

| Operation | Redis Command | Purpose |
|---|---|---|
| Create / Update | SET | Store or update banner |
| Read | GET | Retrieve banner |
| Delete | DEL | Remove banner |
| Check | EXISTS | Check whether banner exists |

### Data Flow

```text
Client
  |
  v
Express API
  |
  v
Redis
  |
  v
Store / Retrieve / Delete Banner
```

### What you learn

- Redis key-value storage.
- SET and GET operations.
- Updating existing values.
- Deleting Redis keys.
- Checking key existence.

### Real-world use cases

- Website announcement messages.
- Maintenance mode messages.
- Temporary application configuration.
- Feature flags for simple applications.

---

# 2. OTP Service

### Concept: Redis String + TTL

OTP stands for One-Time Password.

An OTP is a temporary verification code used to verify a user's identity.

Redis is suitable for OTP storage because it supports automatic key expiration.

### How it works

When a user requests an OTP:

1. The application generates an OTP.
2. Redis stores it against the user's phone number.
3. The OTP gets an expiration time.
4. The user submits the OTP for verification.
5. The application compares the submitted OTP with Redis.
6. If correct, the OTP is deleted so it cannot be reused.

### Example

Suppose the phone number is:

```text
9876543210
```

We store its OTP using:

```redis
SET otp:9876543210 4821 EX 30
```

Here:

- `otp:9876543210` is the Redis key.
- `4821` is the OTP.
- `EX 30` means the key expires after 30 seconds.

### Redis Operations

| Operation | Redis Command | Purpose |
|---|---|---|
| Store OTP | SET | Save OTP |
| Expiration | EX | Set expiration time |
| Retrieve OTP | GET | Get stored OTP |
| Check remaining time | TTL | Check remaining lifetime |
| Delete OTP | DEL | Remove verified OTP |

### Data Flow

```text
User Requests OTP
       |
       v
Express API
       |
       v
Generate OTP
       |
       v
Redis SET + Expiration
       |
       v
User Submits OTP
       |
       v
Compare with Redis
       |
       v
Correct? ---> Delete OTP
```

### What is TTL?

TTL means **Time To Live**.

It tells Redis how many seconds remain before a key expires.

Example:

```redis
TTL otp:9876543210
```

If the remaining lifetime is 15 seconds, Redis returns:

```text
15
```

Once the expiration time is reached, Redis automatically removes the key.

### What you learn

- Temporary data storage.
- Redis expiration.
- TTL.
- OTP verification logic.
- Deleting data after successful verification.

### Real-world use cases

- Phone number verification.
- Email verification.
- Password reset codes.
- Temporary login verification.

**Security note:** This is a learning implementation. Production OTP systems should use cryptographically secure random generation, attempt limits, resend limits, secure comparison, and abuse protection. Never expose OTPs in API responses or logs.

---

# 3. User Profile Cache

### Concept: Redis String and Hash

This implementation demonstrates two different ways of storing user profile data in Redis.

Suppose a user has the following information:

```json
{
  "name": "Pratyush",
  "email": "test@gmail.com",
  "age": 21
}
```

We can store this data using either a Redis String containing JSON or a Redis Hash.

## A. JSON Storage

We convert the entire JavaScript object into a JSON string.

```redis
SET user:101 '{"name":"Pratyush","email":"test@gmail.com","age":21}'
```

To retrieve it:

```redis
GET user:101
```

The application receives a string and converts it back into an object using `JSON.parse()`.

### How it works

```text
JavaScript Object
       |
       v
JSON.stringify()
       |
       v
Redis String
       |
       v
GET
       |
       v
JSON.parse()
       |
       v
JavaScript Object
```

## B. Hash Storage

Redis Hash stores multiple field-value pairs under a single key.

Example:

```redis
HSET user:101 name "Pratyush" email "test@gmail.com" age "21"
```

To retrieve all fields:

```redis
HGETALL user:101
```

Redis returns individual fields and values.

### JSON vs Hash

| Feature | JSON String | Redis Hash |
|---|---|---|
| Storage | Entire object as one string | Individual fields |
| Write | SET | HSET |
| Read | GET | HGETALL |
| Update one field | Rewrite entire JSON | HSET one field |
| Conversion | JSON.stringify / JSON.parse | No JSON conversion required |
| Values | JSON types are preserved in the serialized text | Hash field values are strings |

### What you learn

- Redis Strings.
- Redis Hashes.
- HSET and HGETALL.
- JSON serialization and parsing.
- Difference between storing an object and storing individual fields.

### Real-world use cases

- User profile caching.
- Frequently accessed account information.
- Product information caching.
- Application data that needs fast retrieval.

**Important:** Redis is being used here as a cache, not necessarily as the permanent source of truth. In a real application, user data may live in MongoDB or PostgreSQL, while Redis stores a temporary copy.

---

# 4. Basic Email Queue

### Concept: Redis List

A queue is a data structure that holds tasks until they are processed.

Imagine a user requests an email. Instead of sending it during the API request, the application places the email task into a queue.

A separate process can retrieve and process that task.

### How it works

1. The client sends an email request.
2. Express receives the request.
3. The application creates an email job.
4. The job is converted into JSON.
5. Redis stores the job inside a List.
6. A processing endpoint retrieves the job.
7. The application processes the retrieved job.

### Example Job

```json
{
  "to": "test@gmail.com",
  "subject": "Welcome",
  "body": "Welcome to our application"
}
```

### Redis Operations

| Operation | Redis Command | Purpose |
|---|---|---|
| Add job | LPUSH | Add job to the list |
| Retrieve job | RPOP | Remove and retrieve the oldest job |

### Why LPUSH and RPOP?

Redis Lists support insertion and removal from both ends.

- `LPUSH` inserts a new item at the left.
- `RPOP` removes an item from the right.

Using these together gives FIFO behaviour: First In, First Out.

### Data Flow

```text
Client
  |
  v
POST /emails
  |
  v
Express API
  |
  v
Create Email Job
  |
  v
JSON.stringify()
  |
  v
Redis List (queue:email)
  |
  v
RPOP
  |
  v
Process Email Job
```

### What you learn

- Redis Lists.
- LPUSH and RPOP.
- FIFO queue behaviour.
- JSON-based job storage.
- Separating task creation from task processing.

### Real-world use cases

- Email processing.
- Notification tasks.
- Simple background task queues.
- Processing multiple pending tasks.

### Limitations of a Basic Redis List Queue

This is a manual queue implementation, not a complete job-processing system.

It does not automatically provide:

- Background workers.
- Automatic retries.
- Failed-job tracking.
- Delayed or scheduled jobs.
- Job priorities.
- Built-in job monitoring.

If a job is removed using RPOP and the application crashes before processing it, that job can be lost.

This is where a job queue library such as BullMQ becomes useful.

---

# 5. BullMQ

### Concept: Background Job Processing

BullMQ is a Node.js job queue library built on top of Redis.

It helps applications process background tasks without keeping the user waiting for those tasks to finish.

Unlike our basic Redis List implementation, BullMQ manages job states, workers, retries, and other queue features.

### Why do we need BullMQ?

Imagine an application that sends welcome emails.

Without a background queue:

```text
User Request
     |
     v
Express API
     |
     v
Send Email
     |
     v
Response to User
```

The user has to wait while the email is being processed.

With BullMQ:

```text
User Request
     |
     v
Express API
     |
     v
Add Job to BullMQ
     |
     v
Redis Stores Job
     |
     v
API Responds Immediately
```

A separate worker processes the job.

## Main Components

### 1. Queue

The Queue is responsible for adding jobs.

In our project:

```js
export const emailQueue = new Queue("email", { connection });
```

When the API receives a request, it adds a job:

```js
await emailQueue.add("send-welcome-email", {
  to,
  name
});
```

The job is added to the email queue.

### 2. Job

A job represents one task that needs to be processed.

Example:

```js
{
  to: "test@gmail.com",
  name: "Pratyush"
}
```

A job contains:

- Job name.
- Job data.
- Job ID.
- Processing options.
- Current job state.

### 3. Redis

Redis stores the queue's job data and state.

BullMQ uses Redis to coordinate communication between the queue and workers.

Redis is not the worker. It stores and manages the data BullMQ needs.

### 4. Worker

A Worker retrieves waiting jobs and executes the processing logic.

Example:

```js
const worker = new Worker(
  "email",
  async (job) => {
    console.log("Processing:", job.data);
  },
  { connection }
);
```

The worker listens for jobs in the `email` queue and processes them.

### 5. Job Events

BullMQ provides events to track job processing.

| Event | Meaning |
|---|---|
| completed | Job processed successfully |
| failed | Job processing failed |

### 6. Retry Mechanism

A job can be configured to retry when processing fails.

Example:

```js
{
  attempts: 3,
  backoff: {
    type: "exponential",
    delay: 1000
  }
}
```

This means:

- Maximum attempts: 3.
- Retry delay increases exponentially.
- The job can be attempted again after a failure.

### BullMQ Data Flow

```text
              CLIENT
                 |
                 v
           Express API
              api.js
                 |
                 v
         emailQueue.add()
                 |
                 v
          BullMQ Queue
              queue.js
                 |
                 v
              REDIS
          (Stores Job Data)
                 |
                 v
          BullMQ Worker
             worker.js
                 |
                 v
          Process the Job
                 |
           +-----+-----+
           |           |
           v           v
       Completed     Failed
```

### BullMQ vs Basic Redis List Queue

| Feature | Redis List Queue | BullMQ |
|---|---|---|
| Add jobs | Yes | Yes |
| Retrieve jobs | Manual | Worker |
| Background processing | Manual | Yes |
| Retry mechanism | Manual | Built-in |
| Job states | Manual | Managed by BullMQ |
| Failed-job handling | Manual | Supported |
| Delayed jobs | Manual implementation | Supported |
| Job events | Manual | Supported |

### What you learn

- Queue-based architecture.
- Producer and consumer concepts.
- Background job processing.
- Queue and Worker separation.
- Job data and job states.
- Retry and backoff.
- Completed and failed events.
- Redis as the storage and coordination layer.

### Real-world use cases

- Sending emails.
- Sending SMS and notifications.
- Processing uploaded files.
- Generating reports.
- Scheduled tasks.
- Processing large background workloads.

**Note:** The current learning implementation simulates email processing using a delay. It does not actually send emails.

---

# Redis Concepts Covered

| Redis Concept | Where You Used It |
|---|---|
| Strings | Banner, OTP, Profile JSON |
| SET / GET | Banner, OTP, Profile |
| DEL | Banner, OTP |
| EXISTS | Banner |
| EX / TTL | OTP |
| Hashes | User Profile |
| HSET / HGETALL | User Profile |
| Lists | Basic Email Queue |
| LPUSH / RPOP | Basic Email Queue |
| Queue | BullMQ |
| Workers | BullMQ |
| Job Processing | BullMQ |
| Retries and Backoff | BullMQ |

---

# Basic Redis Queue vs BullMQ: Final Understanding

Both approaches use Redis, but they solve the problem at different levels.

**Basic Redis Queue:**
- You manually manage the queue.
- You manually retrieve jobs.
- You write your own processing logic.
- You handle failures yourself.

**BullMQ:**
- BullMQ manages queue operations.
- Workers process jobs.
- Job states are managed automatically.
- Retries and delayed jobs are supported.

The basic Redis queue helps you understand how queues work internally. BullMQ helps you build a more complete background-processing system.
