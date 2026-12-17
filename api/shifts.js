import crypto from "node:crypto";
import { ensureDbReady, getSql } from "../lib/db.js";
import { INITIAL_METRICS } from "../lib/seed-scenarios.js";

export async function POST() {
  try {
    await ensureDbReady();
    const sql = getSql();
    const shiftId = crypto.randomUUID();

    await sql`
      INSERT INTO shifts (
        id,
        keadilan,
        kepercayaan,
        tekanan,
        current_index,
        completed
      ) VALUES (
        ${shiftId},
        ${INITIAL_METRICS.keadilan},
        ${INITIAL_METRICS.kepercayaan},
        ${INITIAL_METRICS.tekanan},
        0,
        FALSE
      )
    `;

    return Response.json(
      {
        shiftId: shiftId,
        metrics: { ...INITIAL_METRICS },
        currentIndex: 0
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/shifts failed:", error);
    return Response.json({ error: "Gagal memulai sesi shift." }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    await ensureDbReady();
    const sql = getSql();
    const url = new URL(request.url);
    const shiftId = url.searchParams.get("shiftId");

    if (!shiftId) {
      return Response.json({ error: "Parameter shiftId wajib diisi." }, { status: 400 });
    }

    const shiftRows = await sql`
      SELECT id, keadilan, kepercayaan, tekanan, completed, final_score, predicate
      FROM shifts
      WHERE id = ${shiftId}
    `;

    if (shiftRows.length === 0 || !shiftRows[0].completed) {
      return Response.json({ error: "Laporan shift tidak ditemukan atau belum selesai." }, { status: 404 });
    }

    const shift = shiftRows[0];
    const answerRows = await sql`
      SELECT
        scenario_id,
        queue_number,
        tag,
        visitor_title,
        option_key,
        option_text,
        status,
        status_type,
        deltas
      FROM shift_answers
      WHERE shift_id = ${shiftId}
      ORDER BY scenario_id ASC
    `;

    const violationCount = answerRows.filter(function (row) {
      return row.status === "Melanggar Etika";
    }).length;

    const auditLog = answerRows.map(function (row) {
      return {
        queueNumber: row.queue_number,
        tag: row.tag,
        visitorTitle: row.visitor_title,
        optionKey: row.option_key,
        optionText: row.option_text,
        deltas: row.deltas,
        status: row.status,
        statusType: row.status_type
      };
    });

    return Response.json({
      shiftId: shift.id,
      keadilan: shift.keadilan,
      kepercayaan: shift.kepercayaan,
      tekanan: shift.tekanan,
      finalScore: shift.final_score,
      predicate: shift.predicate,
      violationCount: violationCount,
      auditLog: auditLog
    });
  } catch (error) {
    console.error("GET /api/shifts failed:", error);
    return Response.json({ error: "Gagal mengambil laporan shift." }, { status: 500 });
  }
}
