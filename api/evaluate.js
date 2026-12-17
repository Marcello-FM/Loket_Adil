import { ensureDbReady, getSql } from "../lib/db.js";
import { clampScore, getPredicateTitle } from "../lib/seed-scenarios.js";

export async function POST(request) {
  try {
    await ensureDbReady();
    const sql = getSql();
    const body = await request.json();

    const shiftId = typeof body.shiftId === "string" ? body.shiftId.trim() : "";
    const scenarioId = Number(body.scenarioId);
    const optionKey = typeof body.optionKey === "string" ? body.optionKey.toUpperCase() : "";

    if (!shiftId || !Number.isInteger(scenarioId) || !["A", "B", "C"].includes(optionKey)) {
      return Response.json({ error: "Payload evaluasi tidak valid." }, { status: 400 });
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
    if (shift.completed) {
      return Response.json({ error: "Shift sudah selesai." }, { status: 409 });
    }

    const scenarioRows = await sql`
      SELECT id, queue_number, tag, visitor_title, options
      FROM scenarios
      WHERE id = ${scenarioId}
    `;

    if (scenarioRows.length === 0) {
      return Response.json({ error: "Skenario tidak ditemukan." }, { status: 404 });
    }

    const scenario = scenarioRows[0];
    if (shift.current_index + 1 !== scenario.id) {
      return Response.json({ error: "Urutan kasus tidak sesuai progres shift." }, { status: 409 });
    }

    const chosen = scenario.options.find(function (opt) {
      return opt.key === optionKey;
    });

    if (!chosen) {
      return Response.json({ error: "Pilihan opsi tidak ditemukan." }, { status: 400 });
    }

    const newKeadilan = clampScore(shift.keadilan + chosen.deltas.keadilan);
    const newKepercayaan = clampScore(shift.kepercayaan + chosen.deltas.kepercayaan);
    const newTekanan = clampScore(shift.tekanan + chosen.deltas.tekanan);
    const nextIndex = shift.current_index + 1;

    const totalCountRows = await sql`SELECT COUNT(*)::int AS total FROM scenarios`;
    const totalScenarios = totalCountRows[0].total;
    const isLastCase = nextIndex >= totalScenarios;

    const inserted = await sql`
      INSERT INTO shift_answers (
        shift_id,
        scenario_id,
        queue_number,
        tag,
        visitor_title,
        option_key,
        option_text,
        status,
        status_type,
        deltas
      ) VALUES (
        ${shiftId},
        ${scenario.id},
        ${scenario.queue_number},
        ${scenario.tag},
        ${scenario.visitor_title},
        ${chosen.key},
        ${chosen.text},
        ${chosen.status},
        ${chosen.statusType},
        ${JSON.stringify(chosen.deltas)}
      )
      ON CONFLICT (shift_id, scenario_id) DO NOTHING
      RETURNING id
    `;

    if (inserted.length === 0) {
      return Response.json({ error: "Kasus ini sudah dijawab sebelumnya." }, { status: 409 });
    }

    if (isLastCase) {
      const violationRows = await sql`
        SELECT COUNT(*)::int AS total
        FROM shift_answers
        WHERE shift_id = ${shiftId} AND status = 'Melanggar Etika'
      `;
      const violationCount = violationRows[0].total;
      const finalScore = Math.round((newKeadilan + newKepercayaan) / 2);
      const predicateTitle = getPredicateTitle(finalScore, violationCount);

      await sql`
        UPDATE shifts
        SET
          keadilan = ${newKeadilan},
          kepercayaan = ${newKepercayaan},
          tekanan = ${newTekanan},
          current_index = ${nextIndex},
          completed = TRUE,
          final_score = ${finalScore},
          predicate = ${predicateTitle},
          completed_at = NOW()
        WHERE id = ${shiftId}
      `;
    } else {
      await sql`
        UPDATE shifts
        SET
          keadilan = ${newKeadilan},
          kepercayaan = ${newKepercayaan},
          tekanan = ${newTekanan},
          current_index = ${nextIndex}
        WHERE id = ${shiftId}
      `;
    }

    return Response.json({
      metrics: {
        keadilan: newKeadilan,
        kepercayaan: newKepercayaan,
        tekanan: newTekanan
      },
      evaluation: {
        key: chosen.key,
        text: chosen.text,
        status: chosen.status,
        statusType: chosen.statusType,
        deltas: chosen.deltas,
        principles: chosen.principles,
        explanation: chosen.explanation
      },
      currentIndex: nextIndex,
      isLastCase: isLastCase,
      completed: isLastCase
    });
  } catch (error) {
    console.error("POST /api/evaluate failed:", error);
    return Response.json({ error: "Gagal memproses evaluasi keputusan." }, { status: 500 });
  }
}
