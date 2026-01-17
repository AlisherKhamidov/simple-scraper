import { Queue } from "bullmq";
import { connection } from "./redis.js";

export const scrapeQueue = new Queue("scrape", {
  connection
});