import { Worker } from "bullmq";
import { connection } from "./queue.js";

const worker = new Worker(
  "email",
  async (job) => {
    console.log("Processing email job:", job.id, job.name, job.data);

    await new Promise((resolve) => setTimeout(resolve, 1500));

    console.log("Email job completed:", job.id);
  },
  { connection },
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.log(`Job ${job.id} failed with ${err.message}`);
});
