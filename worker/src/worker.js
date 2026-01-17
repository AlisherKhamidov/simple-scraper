import { Worker } from "bullmq";
import { connection } from "./redis.js";
import { fetch } from "./fetcher.js";
import { parse } from "./parser.js";
import { normalize } from "./normalizer.js";
import { save } from "./db.js";

console.log("Worker started");

new Worker(
  "scrape",
  async job => {
    const { url } = job.data;

    console.log("Processing:", url);

    const html = await fetch(url);
    const parsed = parse(html);

    if (!parsed) {
      throw new Error("Parser returned null");
    }

    const normalized = normalize("https://en.wikipedia.org", parsed);
    await save(normalized);
  },
  {
    connection,
    concurrency: 5,
    limiter: {
      max: 5,
      duration: 1000
    }
  }
);