import { neon } from "@neondatabase/serverless";
import { SEED_SCENARIOS } from "./seed-scenarios.js";

let sqlClient = null;
let schemaPromise = null;

export function getSql() {
  if (!sqlClient) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error("DATABASE_URL is not configured");
    }
    sqlClient = neon(databaseUrl);
  }
  return sqlClient;
}

async function initSchemaAndSeed() {
  const sql = getSql();

  await sql`
    CREATE TABLE IF NOT EXISTS scenarios (
      id INTEGER PRIMARY KEY,
      queue_number TEXT NOT NULL,
      waiting_count INTEGER NOT NULL,
      tag TEXT NOT NULL,
      visitor_title TEXT NOT NULL,
      channel_status TEXT NOT NULL,
      context TEXT NOT NULL,
      avatar_type TEXT NOT NULL,
      dialog TEXT NOT NULL,
      document_check JSONB NOT NULL,
      follow_up_reactions JSONB,
      options JSONB NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS shifts (
      id TEXT PRIMARY KEY,
      keadilan INTEGER NOT NULL,
      kepercayaan INTEGER NOT NULL,
      tekanan INTEGER NOT NULL,
      current_index INTEGER NOT NULL DEFAULT 0,
      completed BOOLEAN NOT NULL DEFAULT FALSE,
      final_score INTEGER,
      predicate TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      completed_at TIMESTAMPTZ
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS shift_answers (
      id SERIAL PRIMARY KEY,
      shift_id TEXT NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
      scenario_id INTEGER NOT NULL,
      queue_number TEXT NOT NULL,
      tag TEXT NOT NULL,
      visitor_title TEXT NOT NULL,
      option_key TEXT NOT NULL,
      option_text TEXT NOT NULL,
      status TEXT NOT NULL,
      status_type TEXT NOT NULL,
      deltas JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (shift_id, scenario_id)
    )
  `;

  const countRows = await sql`SELECT COUNT(*)::int AS total FROM scenarios`;
  if (countRows[0].total < SEED_SCENARIOS.length) {
    for (const item of SEED_SCENARIOS) {
      await sql`
        INSERT INTO scenarios (
          id,
          queue_number,
          waiting_count,
          tag,
          visitor_title,
          channel_status,
          context,
          avatar_type,
          dialog,
          document_check,
          follow_up_reactions,
          options
        ) VALUES (
          ${item.id},
          ${item.queueNumber},
          ${item.waitingCount},
          ${item.tag},
          ${item.visitorTitle},
          ${item.channelStatus},
          ${item.context},
          ${item.avatarType},
          ${item.dialog},
          ${JSON.stringify(item.documentCheck)},
          ${item.followUpReactions ? JSON.stringify(item.followUpReactions) : null},
          ${JSON.stringify(item.options)}
        )
        ON CONFLICT (id) DO UPDATE SET
          queue_number = EXCLUDED.queue_number,
          waiting_count = EXCLUDED.waiting_count,
          tag = EXCLUDED.tag,
          visitor_title = EXCLUDED.visitor_title,
          channel_status = EXCLUDED.channel_status,
          context = EXCLUDED.context,
          avatar_type = EXCLUDED.avatar_type,
          dialog = EXCLUDED.dialog,
          document_check = EXCLUDED.document_check,
          follow_up_reactions = EXCLUDED.follow_up_reactions,
          options = EXCLUDED.options
      `;
    }
  }
}

export async function ensureDbReady() {
  if (!schemaPromise) {
    schemaPromise = initSchemaAndSeed().catch(function (error) {
      schemaPromise = null;
      throw error;
    });
  }
  await schemaPromise;
}
