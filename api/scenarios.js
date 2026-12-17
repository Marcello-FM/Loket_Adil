import { ensureDbReady, getSql } from "../lib/db.js";

function toPublicScenario(row) {
  const publicOptions = row.options.map(function (opt) {
    return {
      key: opt.key,
      text: opt.text
    };
  });

  return {
    id: row.id,
    queueNumber: row.queue_number,
    waitingCount: row.waiting_count,
    tag: row.tag,
    visitorTitle: row.visitor_title,
    channelStatus: row.channel_status,
    context: row.context,
    avatarType: row.avatar_type,
    dialog: row.dialog,
    documentCheck: row.document_check,
    followUpReactions: row.follow_up_reactions,
    options: publicOptions
  };
}

export async function GET(request) {
  try {
    await ensureDbReady();
    const sql = getSql();
    const url = new URL(request.url);
    const shiftId = url.searchParams.get("shiftId");

    const scenarioRows = await sql`
      SELECT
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
      FROM scenarios
      ORDER BY id ASC
    `;

    const scenarios = scenarioRows.map(toPublicScenario);

    if (!shiftId) {
      return Response.json({ scenarios: scenarios });
    }

    const shiftRows = await sql`
      SELECT id, keadilan, kepercayaan, tekanan, current_index, completed
      FROM shifts
      WHERE id = ${shiftId}
    `;

    if (shiftRows.length === 0) {
      return Response.json({ error: "Sesi shift tidak ditemukan." }, { status: 404 });
    }

    const shift = shiftRows[0];
    const answerRows = await sql`
      SELECT scenario_id, status_type
      FROM shift_answers
      WHERE shift_id = ${shiftId}
      ORDER BY scenario_id ASC
    `;

    const lastStatusType = answerRows.length > 0
      ? answerRows[answerRows.length - 1].status_type
      : null;

    return Response.json({
      scenarios: scenarios,
      shift: {
        shiftId: shift.id,
        metrics: {
          keadilan: shift.keadilan,
          kepercayaan: shift.kepercayaan,
          tekanan: shift.tekanan
        },
        currentIndex: shift.current_index,
        completed: shift.completed,
        lastStatusType: lastStatusType
      }
    });
  } catch (error) {
    console.error("GET /api/scenarios failed:", error);
    return Response.json({ error: "Gagal memuat data skenario." }, { status: 500 });
  }
}
