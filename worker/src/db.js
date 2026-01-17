import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

await pool.query(`
  CREATE TABLE IF NOT EXISTS pages (
    id SERIAL PRIMARY KEY,
    url TEXT UNIQUE,
    title TEXT,
    description TEXT,
    scraped_at TIMESTAMP
  )
`);

export async function save(data) {
  await pool.query(
    `
    INSERT INTO pages (url, title, description, scraped_at)
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (url) DO NOTHING
    `,
    [data.url, data.title, data.description, data.scraped_at],
  );
}
