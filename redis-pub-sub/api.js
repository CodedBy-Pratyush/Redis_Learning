import 'dotenv/config';
import express from 'express';
import Redis from 'ioredis';

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

const publisher = new Redis(
  process.env.REDIS_URL || 'redis://localhost:6379'
);

app.post('/notification', async (req, res) => {
  try {
    const payload = {
      title: req.body.title || 'Default Title',
      body: req.body.body || '',
      createdAt: new Date().toISOString()
    };

    const subscriberCount = await publisher.publish(
      'notification',
      JSON.stringify(payload)
    );

    res.status(200).json({
      message: 'Notification published',
      subscriberCount
    });
  } catch (error) {
    console.error('Publishing failed:', error);

    res.status(500).json({
      message: 'Failed to publish notification'
    });
  }
});

app.listen(port, () => {
  console.log(`Publisher API is running on port ${port}`);
});

async function closePublisher() {
  await publisher.quit();
  process.exit(0);
}

process.on('SIGINT', closePublisher);
process.on('SIGTERM', closePublisher);
