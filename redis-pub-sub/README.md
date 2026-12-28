# Redis Pub/Sub with Node.js

A small working example of Redis **Publish/Subscribe (Pub/Sub)** using Node.js, Express, and `ioredis`.

## 1. Requirements

- Node.js 18 or newer
- Redis server running and reachable
- npm

## 2. Project structure

```text
redis-pub-sub/
├── api.js
├── subscriber.js
├── package.json
├── .env.example
└── README.md
```

## 3. Setup

Install dependencies:

```bash
npm install
```

Create a `.env` file by copying `.env.example`, then set your Redis connection URL:

```env
REDIS_URL=redis://localhost:6379
PORT=3000
```

Start Redis before starting the Node.js processes. If Redis is running locally on its default port, the example URL above will work.

## 4. Run the example

Open two terminals in this project directory.

**Terminal 1 — start the subscriber:**

```bash
npm run subscriber
```

Expected output:

```text
Subscribed successfully! Total channels: 1
```

**Terminal 2 — start the publisher API:**

```bash
npm run publisher
```

The API runs at `http://localhost:3000`.

## 5. Test the API

Send a POST request to:

```text
http://localhost:3000/notification
```

JSON request body:

```json
{
  "title": "New Payment Received",
  "body": "Your payment of Rs. 2000 was successful."
}
```

Example response:

```json
{
  "message": "Notification published",
  "subscriberCount": 1
}
```

The subscriber terminal prints the received notification. `subscriberCount` is the number of clients currently subscribed to the channel when Redis handles the publish command. It is not a count of messages delivered historically.

---

# Concepts and theory

## 6. What is messaging?

Messaging is a way for separate parts of an application to communicate by sending messages instead of calling each other directly.

For example, after a payment succeeds:

1. The payment service confirms the payment.
2. It sends a `PaymentSuccessful` message.
3. Other parts of the system can react, such as sending an email, updating analytics, or notifying the user.

The payment service does not need to contain all those tasks itself. A messaging system helps reduce direct dependencies between services.

## 7. What is Publish/Subscribe (Pub/Sub)?

Pub/Sub is a messaging pattern in which:

- **Publisher:** sends a message to a channel or topic.
- **Channel/topic:** identifies the kind of message.
- **Subscriber:** listens to a channel and receives messages published to it.

In this project:

- `api.js` is the publisher.
- `notification` is the channel.
- `subscriber.js` is the subscriber.

The publisher sends a message to Redis. Redis forwards that message to the clients currently subscribed to that channel.

### Flow

```text
Publisher
   |
   | PUBLISH notification "message"
   v
Redis channel: notification
   |
   +--------> Subscriber A
   |
   +--------> Subscriber B
   |
   +--------> Subscriber C
```

Every active subscriber to the channel receives the published message. The publisher does not need to know who those subscribers are.

### Important characteristics

- **One-to-many:** one published message can reach multiple active subscribers.
- **Loose coupling:** publisher and subscribers do not need direct references to each other.
- **Real-time delivery:** messages are pushed to connected subscribers.
- **No message history:** Redis Pub/Sub does not store messages for later consumption.
- **Offline subscribers miss messages:** a subscriber that is disconnected when a message is published will not receive that message later.
- **No acknowledgement/retry mechanism:** standard Redis Pub/Sub does not provide per-message acknowledgement or automatic redelivery.

## 8. What is a Message Queue?

A message queue is a messaging approach in which messages are placed into a queue and processed by consumers.

A producer adds a message to the queue. A consumer reads and processes it. Depending on the queue technology and configuration, the message may remain available until it is acknowledged or otherwise completed.

### Flow

```text
Producer
   |
   v
Message Queue
   |
   +--------> Worker 1
   |
   +--------> Worker 2
```

A queue is commonly used for background jobs such as:

- Sending emails
- Generating invoices or PDFs
- Processing uploaded images
- Retrying failed operations
- Running scheduled tasks

### Important characteristics

- **Work distribution:** competing workers can share jobs.
- **Buffering:** jobs can wait until a worker is ready.
- **Reliability features:** queue systems commonly support acknowledgements, retries, and dead-letter handling, depending on configuration.
- **Backpressure:** a queue can absorb bursts of work instead of requiring every task to run immediately.
- **Persistence:** many queue systems can persist jobs, depending on the technology and configuration.

A queue is not automatically reliable just because it is called a queue. Durability, acknowledgement, retry, and delivery guarantees depend on its configuration and implementation.

## 9. Pub/Sub vs Queue

| Feature | Pub/Sub | Queue |
|---|---|---|
| Main purpose | Broadcast events | Distribute jobs |
| Delivery pattern | One-to-many | Usually one worker processes each job |
| Offline consumer | Usually misses the message | Job can wait in the queue |
| Message storage | No history in standard Redis Pub/Sub | Usually stored until processed/removed |
| Acknowledgement | No | Commonly supported |
| Retry | Not built in | Commonly supported |
| Typical use | Live notifications, events | Emails, reports, background jobs |

**Simple way to remember:**

- Pub/Sub: "Tell everyone who is listening."
- Queue: "Keep this task until a worker processes it."

## 10. Redis Pub/Sub vs Redis Streams

Redis offers both Pub/Sub and Streams, but they solve different problems.

| Feature | Redis Pub/Sub | Redis Streams |
|---|---|---|
| Message history | No | Yes |
| Consumer groups | No | Yes |
| Offline consumer recovery | No | Yes, by reading pending/new entries |
| Acknowledgement | No | Supported with consumer groups |
| Best suited for | Live broadcasting | Durable event processing |

Use Redis Pub/Sub when missing an offline message is acceptable. Consider Redis Streams or a dedicated queue system when messages must be processed later, acknowledged, or retried.

## 11. Where should I use each one?

**Use Pub/Sub:**
- Live notifications
- Live dashboard updates
- Broadcasting cache invalidation events
- Informing multiple services about an event when occasional missed events are acceptable

**Use a Queue:**
- Sending payment confirmation emails
- Generating invoices
- Processing files
- Running background jobs
- Tasks that need retries or controlled processing

## 12. Important production considerations

This example is for learning the Pub/Sub flow. Before using it in production:

- Validate request body fields and limit payload size.
- Add authentication and rate limiting to the publisher API.
- Handle Redis connection failures and monitor the Redis client.
- Avoid logging secrets or sensitive message data.
- Decide whether lost messages are acceptable.
- Use Redis Streams or a queue when durable processing, acknowledgements, or retries are required.
- Close Redis connections cleanly during shutdown.

## 13. Key terms to remember

- **Publisher / Producer:** creates and sends a message.
- **Subscriber / Consumer:** receives a message or processes a job.
- **Channel / Topic:** name used to route Pub/Sub messages.
- **Queue:** holds jobs for consumers to process.
- **Worker:** process that performs a background job.
- **Acknowledgement (ACK):** confirmation that a message/job was processed.
- **Retry:** attempt to process a failed job again.
- **Dead-letter queue (DLQ):** place for jobs that repeatedly fail, when supported by the queue system.
- **Consumer group:** a group of consumers that share work, supported by systems such as Redis Streams.

---

## Quick interview answer

**What is the difference between Pub/Sub and a message queue?**

Pub/Sub broadcasts a message to all currently active subscribers of a channel. It is useful for real-time events and notifications, but standard Redis Pub/Sub does not store messages or redeliver them to offline subscribers.

A message queue stores jobs for consumers to process. It is useful for background tasks because queue systems commonly support buffering, acknowledgements, retries, and controlled processing. The exact guarantees depend on the queue implementation and configuration.
