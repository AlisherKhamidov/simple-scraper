import axios from "axios";

export async function fetch(url) {
  const res = await axios.get(url, {
    timeout: 10000,
    headers: {
      "User-Agent": "SimpleScraperBot/1.0"
    }
  });
  return res.data;
}