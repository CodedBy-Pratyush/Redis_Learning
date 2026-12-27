import express from "express";
import { emailQueue } from "./queue.js";

const app = express();

app.use(express.json());

app.post("/welcome-email", async (req, res) => {
  const { to, name } = req.body;

  const job = await emailQueue.add(
    "send-welcome-email",
    {
      to,
      name: name || "Learner",
    },
    {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
    },
  );

  return res.json({
    message: "Welcome email queued",
    jobId: job.id,
  });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
