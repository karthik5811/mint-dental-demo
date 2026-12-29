import { seed, available, services, prices, staff, day } from "./model.js";
const schema =
  "CREATE TABLE IF NOT EXISTS demos (id TEXT PRIMARY KEY, rev INTEGER, data TEXT, updated INTEGER)";
async function save(db, id, d, rev) {
  const r = await db
    .prepare(
      "UPDATE demos SET data=?,rev=rev+1,updated=unixepoch() WHERE id=? AND rev=?",
    )
    .bind(JSON.stringify(d), id, rev)
    .run();
  if (!r.meta.changes) throw Error("Refresh and try again");
}
async function reply(e, q, es) {
  const menu = services.map((s, i) => s + " $" + prices[i]).join(", ");
  if (e.OPENAI_API_KEY)
    try {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + e.OPENAI_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          max_tokens: 150,
          messages: [
            {
              role: "system",
              content:
                "Mint Dental demo receptionist. Answer service questions briefly in " +
                (es ? "Spanish" : "English") +
                ". " +
                menu +
                ". Daily 9am–5pm UTC subject to staff availability. Direct booking to booking button. Never claim actions, give medical advice or invent details.",
            },
            { role: "user", content: q },
          ],
        }),
      });
      if (r.ok) return (await r.json()).choices[0].message.content;
    } catch {}
  if (/hour|open|horario|abren/i.test(q))
    return es
      ? "De 9 a 17 UTC según disponibilidad."
      : "We’re open daily from 9 am to 5 pm UTC, subject to availability.";
  if (/book|cita|cancel|resched/i.test(q))
    return es
      ? "Usa Reservar cita o Mis citas para hacer cambios."
      : "Choose Book appointment to see times or My visits to change a booking.";
  return es
    ? "Consulta $95, blanqueamiento $250, alineadores $1800 e implantes $1200. ¿Quieres reservar una cita?"
    : "Our starting prices are " +
        menu +
        ". Select Book appointment to check availability.";
}
async function send(e, m) {
  const post = async (url, key, data) => {
    try {
      return (
        await fetch(url, {
          method: "POST",
          headers: {
            Authorization: "Bearer " + key,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        })
      ).ok
        ? "Accepted"
        : "Failed";
    } catch {
      return "Failed";
    }
  };
  if (e.RESEND_API_KEY && e.TEST_EMAIL && e.FROM_EMAIL)
    m.email = await post("https://api.resend.com/emails", e.RESEND_API_KEY, {
      from: e.FROM_EMAIL,
      to: [e.TEST_EMAIL],
      subject: "Mint Dental demo",
      text: m.text,
    });
  if (m.wa && e.WA_TOKEN && e.WA_ID && e.TEST_PHONE && e.WA_VERSION)
    m.whatsapp = await post(
      "https://graph.facebook.com/" +
        e.WA_VERSION +
        "/" +
        e.WA_ID +
        "/messages",
      e.WA_TOKEN,
      {
        messaging_product: "whatsapp",
        to: e.TEST_PHONE,
        type: "text",
        text: { body: m.text },
      },
    );
}
function notice(d, v, event) {
  const m = {
    text:
      event +
      " · " +
      services[v.s] +
      " · " +
      staff[v.doc] +
      " · " +
      v.date +
      " " +
      v.time +
      " UTC",
    email: "Preview",
    wa: v.wa,
    whatsapp: v.wa ? "Preview" : "Off",
  };
  d.outbox.unshift(m);
  return m;
}
export default {
  async fetch(req, e) {
    const db = e.DB,
      id = req.headers.get("X-Demo");
    if (
      !/^[a-f0-9-]{36}$/.test(id || "") ||
      new URL(req.url).pathname != "/api"
    )
      return new Response(null, { status: 404 });
    try {
      await db.exec(schema);
      await db
        .prepare("INSERT OR IGNORE INTO demos VALUES(?,0,?,unixepoch())")
        .bind(id, JSON.stringify(seed()))
        .run();
      const { data, rev } = await db
        .prepare("SELECT * FROM demos WHERE id=?")
        .bind(id)
        .first();
      const d = JSON.parse(data);
      if (req.method === "GET") return Response.json({ ...d, rev });
      const raw = await req.text();
      if (raw.length > 3000 || data.length > 150000) throw Error();
      const a = JSON.parse(raw);
      if (a.rev !== rev) throw Error();
      let m;
      const v = d.visits.find((x) => x.id === a.id);
      switch (a.type) {
        case "book": {
          if (
            (v && v.status !== "Booked") ||
            !a.name?.trim() ||
            !/^\S+@\S+\.\S+$/.test(a.email) ||
            !Number.isInteger(a.doc) ||
            !Number.isInteger(a.s) ||
            !available(d, a)
          )
            throw Error();
          const x = {
            id: v?.id || crypto.randomUUID(),
            name: a.name,
            email: a.email,
            date: a.date,
            time: a.time,
            s: a.s,
            doc: a.doc,
            status: "Booked",
            wa: !!a.wa,
            sample: !!v?.sample,
          };
          if (v) Object.assign(v, x, { reminded: false });
          else d.visits.push(x);
          m = notice(d, x, v ? "Rescheduled" : "Confirmed");
          break;
        }
        case "Cancelled":
        case "Completed":
          if (v.status !== "Booked") throw Error();
          v.status = a.type;
          if (a.type === "Cancelled") m = notice(d, v, a.type);
          break;
        case "off": {
          if (
            d.visits.some(
              (x) =>
                x.doc === a.doc && x.date === a.date && x.status === "Booked",
            )
          )
            return Response.json({ error: "Move existing bookings first." });
          const list = d.off[a.doc];
          d.off[a.doc] = list.includes(a.date)
            ? list.filter((t) => t !== a.date)
            : [...list, a.date];
          break;
        }
        case "lead":
          d.leads.unshift({
            name: String(a.name),
            note: String(a.note),
            contact: String(a.contact),
            status: "New",
          });
          break;
        case "status":
          d.leads[a.i].status = String(a.status);
          break;
        case "chat":
          d.messages.push({
            q: String(a.q),
            r: await reply(e, String(a.q), a.es),
          });
          break;
        default:
          throw Error();
      }
      await save(db, id, d, rev);
      if (m) {
        await send(e, m);
        await save(db, id, d, rev + 1);
      }
      return Response.json({ ...d, rev: rev + (m ? 2 : 1) });
    } catch {
      return Response.json(
        { error: "Check availability and refresh to get the latest data." },
        { status: 409 },
      );
    }
  },
  async scheduled(_, e) {
    await e.DB.exec(schema);
    await e.DB.exec("DELETE FROM demos WHERE updated < unixepoch()-7776000");
    for (const { data, id, rev } of (
      await e.DB.prepare("SELECT * FROM demos WHERE data LIKE '%Booked%'").all()
    ).results) {
      const d = JSON.parse(data),
        queue = [];
      for (const v of d.visits) {
        const left = Date.parse(v.date + "T" + v.time + "Z") - Date.now();
        if (
          !v.sample &&
          !v.reminded &&
          v.status === "Booked" &&
          left > 0 &&
          left <= 86400000
        ) {
          v.reminded = true;
          queue.push(notice(d, v, "Reminder"));
        }
      }
      if (queue.length) {
        await save(e.DB, id, d, rev);
        for (const m of queue) await send(e, m);
        await save(e.DB, id, d, rev + 1);
      }
    }
  },
};
