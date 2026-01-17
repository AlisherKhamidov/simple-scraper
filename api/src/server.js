import express from "express";
import { scrapeQueue } from "./queue.js";

const app = express();
app.use(express.json());

app.post("/jobs", async (req, res) => {
  const { url } = req.body;

  if (!url || !/^https?:\/\//i.test(url)) {
    return res.status(400).json({ error: "Invalid URL" });
  }

  const job = await scrapeQueue.add(
    "scrape",
    { url },
    {
      attempts: 3,
      backoff: { type: "exponential", delay: 5000 }
    }
  );

  res.json({
    status: "queued",
    jobId: job.id
  });
});

app.listen(3000, () => {
  console.log("API listening on :3000");
});