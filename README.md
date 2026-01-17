# Simple scraper

## How to start?
### Run it
```docker compose up --build```

### Add a job:
```bash
curl -X POST localhost:3000/jobs \
  -H "Content-Type: application/json" \
  -d '{"url":"https://en.wikipedia.org/wiki/Crab"}'
  ```

---

# 🏗 Architecture Overview

This project implements a **scalable web scraping pipeline** using **Node.js, Express, BullMQ, Redis, and PostgreSQL**, fully containerized with **Docker Compose**.

The system is designed around **asynchronous job processing**, allowing safe retries, rate limiting, and horizontal scaling.

---

## High-Level Flow

```
Client
  ↓
Express API
  ↓
BullMQ Queue (Redis)
  ↓
Worker(s)
  ↓
Fetcher → Parser → Normalizer
  ↓
Storage (Postgres / S3 / Elasticsearch)
```

---

## Components

### 1️⃣ API Service (Express)

**Purpose**

* Accepts scrape requests
* Validates input
* Enqueues jobs into BullMQ

**Responsibilities**

* Input validation (URL format, protocol)
* Job configuration (retries, backoff)
* No scraping logic

**Why**

* Keeps the system decoupled
* Allows multiple clients or services to enqueue jobs
* Prevents blocking HTTP requests

---

### 2️⃣ Job Queue (BullMQ + Redis)

**Purpose**

* Reliable job orchestration

**Why BullMQ**

* Built on Redis but adds:

  * Job states (waiting, active, failed, completed)
  * Automatic retries
  * Backoff strategies
  * Rate limiting
  * Concurrency control
  * Crash recovery

**Job Payload Example**

```json
{
  "url": "https://en.wikipedia.org/wiki/Crab"
}
```

**Queue Guarantees**

* Jobs are processed **at least once**
* Failed jobs do not loop infinitely
* Workers can scale horizontally

---

### 3️⃣ Worker Service

**Purpose**

* Consumes jobs from BullMQ
* Executes the scraping pipeline

**Key Features**

* Stateless (safe to scale)
* Configurable concurrency
* Rate-limited per worker
* Fault-tolerant

**Execution Model**

* BullMQ pushes jobs to workers
* Workers process jobs independently
* Failed jobs are retried automatically

---

## Scraping Pipeline (Worker Internals)

Each worker executes the following steps **in order**:

```
Fetcher → Parser → Normalizer → Storage
```

---

### 4️⃣ Fetcher

**Purpose**

* Download raw content

**Current Implementation**

* Axios (HTTP/HTTPS)

**Future Extensions**

* Playwright / Puppeteer (JS-rendered pages)
* Proxy support
* User-agent rotation
* Timeout handling

**Responsibility Boundary**

* Fetcher does NOT parse or store data

---

### 5️⃣ Parser

**Purpose**

* Extract structured data from raw HTML

**Implementation**

* Cheerio (server-side DOM parsing)

**Design Principles**

* Avoid fragile CSS class names
* Prefer semantic tags and data attributes
* Return `null` if expected structure is missing

**Output**

```json
{
  "statsId": "75548143",
  "title": "...",
  "url": "/article/path"
}
```

---

### 6️⃣ Normalizer

**Purpose**

* Convert parsed data into a **stable internal schema**

**Responsibilities**

* Resolve relative URLs
* Trim and sanitize strings
* Add metadata (timestamps, source)
* Prepare data for storage

**Why**

* Decouples parsing logic from storage schema
* Allows multiple parsers to feed the same database

---

### 7️⃣ Storage Layer

**Current**

* PostgreSQL

**Stored Data**

* Normalized structured records
* Deduplicated by URL

**Future Targets**

* S3 (raw HTML snapshots)
* Elasticsearch / OpenSearch (search & analytics)
* Data warehouse (ETL pipelines)

---

## Infrastructure (Docker Compose)

**Services**

* `api` – Express HTTP API
* `worker` – BullMQ worker
* `redis` – Queue backend
* `postgres` – Persistent storage

**Why Docker Compose**

* Reproducible local development
* Easy scaling (`docker compose up --scale worker=5`)
* Clear service boundaries

---

## Scalability Model

| Layer    | Scaling Strategy          |
| -------- | ------------------------- |
| API      | Horizontal                |
| Queue    | Redis-backed              |
| Workers  | Horizontal                |
| Fetching | Concurrency + rate limits |
| Storage  | Independent               |

Workers can be scaled without changing the API or queue.

---

## Fault Tolerance & Reliability

* BullMQ retries failed jobs
* Exponential backoff prevents hammering targets
* Rate limiting avoids bans
* Invalid jobs fail fast
* Workers can crash without losing jobs

---

## Why This Architecture

✅ Separation of concerns
✅ Production-ready queueing
✅ Easy horizontal scaling
✅ Clear extension points
✅ Safe scraping practices

This architecture can support:

* Large-scale scraping
* ETL pipelines
* Background processing
* Distributed crawling

---

## Future Improvements

* Bull Board UI
* Domain-based rate limiting
* Playwright fetcher fallback
* Proxy rotation
* Dead-letter queue
* Metrics & monitoring

---

