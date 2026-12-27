import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis("redis://localhost:6379");
const queueKey = "queue:email";

app.post("/emails", async (req, res) => {
  const { to, subject, body } = req.body;

  const job = {
    to,
    subject: subject || "No Subject",
    body,
    createdAt: new Date().toISOString(),
  };

  await redis.lpush(queueKey, JSON.stringify(job));

  res.json({ queued: true, job });
});

app.get("/emails/process", async (req, res) => {
  const rawJob = await redis.rpop(queueKey);

  if (!rawJob) {
    return res.json({ message: "No jobs in queue" });
  }

  const job = JSON.parse(rawJob);

  res.json({ message: "Email job processed (demo only)", job });
});

app.listen(3000, ()=>{
  console.log("runnnnn")
});


// Limitation

// 1. No automatic background processing.
// 2. No retry if a job fails.
// 3. No failed-job tracking.
// 4. Jobs can be lost if the worker crashes.
// 5. No job priority.
// 6. No delayed or scheduled jobs.
// 7. No job monitoring dashboard.
// 8. No actual email sending.