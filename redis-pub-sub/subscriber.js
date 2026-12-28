import 'dotenv/config';
import Redis from 'ioredis';

const subscriber = new Redis(
  process.env.REDIS_URL || 'redis://localhost:6379'
);

subscriber.on('error', (error) => {
  console.error('Redis subscriber error:', error);
});

subscriber.subscribe('notification', (error, count) => {
  if (error) {
    console.error('Failed to subscribe:', error);
    return;
  }

  console.log(`Subscribed successfully! Total channels: ${count}`);
});

subscriber.on('message', (channel, message) => {
  try {
    const notification = JSON.parse(message);

    console.log(`Received message from ${channel}:`);
    console.log(notification);
  } catch (error) {
    console.error('Could not parse message:', error);
  }
});

async function closeSubscriber() {
  await subscriber.quit();
  process.exit(0);
}

process.on('SIGINT', closeSubscriber);
process.on('SIGTERM', closeSubscriber);
