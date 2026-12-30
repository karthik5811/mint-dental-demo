import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  CalendarDays,
  ArrowUpRight,
  ArrowRight,
  Globe,
  LayoutDashboard,
  MessageCircle,
  Star,
  Sparkles,
  X,
  ArrowLeft,
  CalendarCheck,
  ChevronDown,
  Menu,
  Clock,
  MapPin,
  Smile,
  Check,
  ChevronRight,
} from "lucide-react";
import { services, prices, staff, hours, available, day, seed } from "./model";
import "@fontsource-variable/dm-sans";
import "@fontsource/dm-serif-display/latin.css";
import "@fontsource/dm-serif-display/latin-italic.css";
import "./style.css";
function Tooth() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <path d="M24 7C13 0 1 5 6 18c2 5 1 16 7 17 4 0 2-13 7-13s3 13 7 13c6-1 5-12 7-17C39 5 29 2 20 5" />
    </svg>
  );
}
function Implant() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      stroke="currentColor"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M10 16Q2 0 18 5Q34 0 26 16ZM13 16l3 15h4l3-15M12 22l12-2m-11 7 10-2" />
    </svg>
  );
}
const tabs = [
  "Overview",
  "Calendar",
  "Leads",
  "Enquiries",
  "Staff",
  "Notifications",
];
function MintChat({ t, names, book, open, close }) {
  const [topic, choose] = state("menu");
  const focusReply = React.useCallback(node => {
    node?.focus({ preventScroll: true });
  }, []);
  const booking = t("Book an appointment", "Reservar una cita");
  const options = [
    [CalendarDays, booking, "book"],
    [Smile, t("Services & prices", "Servicios y precios"), "prices"],
    [Clock, t("Opening hours", "Horario de atención"), "hours"],
    [CalendarCheck, t("Manage my visits", "Gestionar mis citas"), "visits"],
    [MessageCircle, t("Contact the clinic", "Contactar con la clínica"), "contact"],
  ];
  const prompts = {
    menu: t("Hi! How can I help you today?", "¡Hola! ¿Cómo puedo ayudarte hoy?"),
    book: t("Which service would you like to book?", "¿Qué servicio quieres reservar?"),
    prices: t("Here are our starting prices. Choose a service to see available times.",
      "Estos son los precios iniciales. Elige un servicio para ver horarios disponibles."),
    hours: t("We’re open from 09:00 to 17:00 UTC. The last appointment starts at 16:00.",
      "Abrimos de 09:00 a 17:00 UTC. La última cita comienza a las 16:00."),
    visits: t("Open My visits to review, reschedule or cancel a booking.",
      "Abre Mis citas para consultar, cambiar o cancelar una reserva."),
    contact: t("Send the team a message. For this demo, use sample details only.",
      "Envía un mensaje al equipo. Para esta demo, usa solo datos ficticios."),
  };
  const current = options.find(([, , id]) => id === topic);
  return (
    <aside id="mint-chat" aria-label="Mint AI">
      <div className="mint-head">
        <span><Sparkles size={22} /></span>
        <div>Mint AI<small>{t("Virtual receptionist", "Recepción virtual")}</small></div>
        <button aria-label={t("Minimize chat", "Minimizar chat")} onClick={close}>
          <ChevronDown />
        </button>
      </div>
      <div className="mint-body" key={topic}>
        {current && <div className="mint-choice">{current[1]}</div>}
        <div className="mint-reply" tabIndex={-1} ref={focusReply}>{prompts[topic]}</div>
        {topic === "menu" ? options.map(([Icon, label, id]) => (
          <button key={id} onClick={() => choose(id)}>
            <Icon size={19} />{label}<ChevronRight size={17} />
          </button>
        )) : topic === "prices" || topic === "book" ? names.map((name, i) => (
          <button key={i} onClick={() => book(i)}>
            {name}<strong>${prices[i]}</strong><ChevronRight size={17} />
          </button>
        )) : (
          <button className="primary" onClick={() => topic === "hours" ? choose("book") : open(topic)}>
            {topic === "hours" ? booking : topic === "visits" ? t("My visits", "Mis citas") : t("Write a message", "Escribir un mensaje")}
            <ArrowRight size={17} />
          </button>
        )}
        {current && (
          <button className="mint-back" onClick={() => choose("menu")}>
            <ArrowLeft size={16} />{t("All options", "Todas las opciones")}
          </button>
        )}
      </div>
    </aside>
  );
}
function App() {
  const launcher = React.useRef(null);
  function closeChat() {
    open("");
    launcher.current?.focus({ preventScroll: true });
  }
  const [d, set] = state(seed),
    [page, open] = state(""),
    [es, lang] = state(false),
    [v, edit] = state({}),
    [busy, wait] = state(false),
    [err, error] = state(""),
    [date, pick] = state(day(1)),
    [tab, select] = state(0);
  const t = (a, b) => (es ? b : a),
    names = es
      ? [
          "Odontología general",
          "Blanqueamiento",
          "Alineadores",
          "Implantes dentales",
        ]
      : services;
  async function api(a, done) {
    wait(true);
    error("");
    try {
      const r = await fetch("/api", {
        method: a ? "POST" : "GET",
        headers: { "X-Demo": (localStorage.mintId ||= crypto.randomUUID()) },
        body: a && JSON.stringify({ ...a, rev: d.rev }),
      });
      const data = await r.json();
      if (data.error) error(data.error);
      else {
        set(data);
        done?.();
      }
    } catch {
      error("Unable to connect. Try refreshing.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    api();
  }, []);
  useEffect(() => {
    error("");
    document.body.style.overflow = page && page !== "chat" ? "hidden" : "";
    const key = (e) => {
      if (e.key === "Escape") page === "chat" ? closeChat() : open("");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [page]);
  function book(s = 0, x) {
    edit(
      x || {
        s,
        date: day(1),
        doc: 0,
        time: "",
        name: "",
        email: "",
        wa: false,
      },
    );
    open("book");
  }
  const update = (o) => edit({ ...v, ...o }),
    btn = t("Book appointment", "Reservar cita"),
    vis = t("My visits", "Mis citas"),
    chat = t("Chat with AI", "Chat con IA"),
    contact = t("Contact", "Contacto");
  const nav = (
    <>
      <a onClick={() => open("")} href="#services">
        {t("Services", "Servicios")}
      </a>
      <a onClick={() => open("")} href="#about">
        {t("About us", "Nosotros")}
      </a>
      <button onClick={() => open("contact")}>{contact}</button>
      <button onClick={() => open("visits")}>{vis}</button>
    </>
  );
  const dash = (
    <button className="dark" onClick={() => open("admin")}>
      <LayoutDashboard size={17} />
      Dashboard
    </button>
  );
  const booking = (
    <button className="primary" onClick={() => book()}>
      <CalendarDays size={19} />
      {btn}
    </button>
  );
  const visits = d.visits
    .slice()
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  function rows(items, admin = false) {
    return items.length ? (
      items.map((x) => (
        <article key={x.id}>
          <b>
            {x.name} · {names[x.s]}
          </b>
          <div>
            {x.date} · {x.time} UTC · {staff[x.doc]}
          </div>
          {admin && <small>{x.email}</small>}
          <div className="row">
            <strong>{x.status}</strong>
            {x.status === "Booked" && (
              <>
                <button onClick={() => book(x.s, x)}>
                  {t("Reschedule", "Cambiar")}
                </button>
                <button
                  disabled={busy}
                  onClick={() => api({ type: "Cancelled", id: x.id })}
                >
                  {t("Cancel", "Cancelar")}
                </button>
                {admin && (
                  <button
                    disabled={busy}
                    onClick={() => api({ type: "Completed", id: x.id })}
                  >
                    Complete
                  </button>
                )}
              </>
            )}
          </div>
        </article>
      ))
    ) : (
      <p>{t("No appointments here yet.", "Sin citas.")}</p>
    );
  }
  const calendar = (
    <input
      aria-label="Calendar date"
      type="date"
      value={date}
      onChange={(e) => pick(e.target.value)}
    />
  );
  const completed = d.visits.filter((x) => x.status === "Completed");
  const history = d.messages.map((m, i) => (
    <article key={i}>
      <b>{m.q}</b>
      <div>{m.r}</div>
    </article>
  ));
  const slots = hours.filter((time) => available(d, { ...v, time }));
  return (
    <>
      <header>
        <div className="wrap bar">
          <a href="#" className="logo">
            <Tooth />
            Mint Dental
          </a>
          <nav>{nav}</nav>
          <div className="row">
            <button onClick={() => lang(!es)}>
              <Globe size={17} />
              {es ? "ES" : "EN"}
            </button>
            {dash}
            <button
              className="mobile"
              aria-label="Menu"
              onClick={() => open("menu")}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <main>
        <div className="wrap hero">
          <div className="copy">
            <small className="pill">
              <i />
              {t("Accepting new patients", "Aceptamos pacientes nuevos")}
            </small>
            <h1>
              {t("Healthy smiles.", "Sonrisas sanas.")}
              <br />
              <em>{t("Happy lives.", "Vidas felices.")}</em>
            </h1>
            <p>
              {t(
                "Gentle, modern dental care for the whole family. Book your visit online or chat with our AI receptionist anytime.",
                "Cuidado dental moderno para toda la familia. Reserva en línea o habla con nuestra recepción virtual.",
              )}
            </p>
            <div className="row actions">
              {booking}
              <button className="outline" onClick={() => open("chat")}>
                <MessageCircle size={20} />
                {chat}
              </button>
            </div>
          </div>
          <div className="photo">
            <img src="/hero.jpg" alt="Smiling patient" />
            <div className="rating">
              <div className="stars">
                {hours.slice(0, 5).map((h) => (
                  <Star key={h} size={17} fill="currentColor" />
                ))}
              </div>
              <b>4.9/5</b> · {t("500+ reviews", "500+ reseñas")}
            </div>
            <Sparkles className="shine" size={64} strokeWidth={1.3} />
          </div>
        </div>
      </main>
      <section id="services" className="wrap">
        <div className="eyebrow">{t("OUR SERVICES", "SERVICIOS")}</div>
        <h2>{t("Care for every smile", "Cuidado para cada sonrisa")}</h2>
        <div className="grid">
          {[Tooth, Sparkles, Smile, Implant].map((Icon, i) => (
            <button className="card" key={i} onClick={() => book(i)}>
              <span>
                <Icon size={34} strokeWidth={1.6} />
              </span>
              <ArrowUpRight size={21} />
              <b>{names[i]}</b>
              <small>
                {t("From", "Desde")} ${prices[i]}
              </small>
            </button>
          ))}
        </div>
      </section>
      <footer id="about">
        <div className="wrap">
          <h2>{t("About Mint Dental", "Sobre Mint Dental")}</h2>
          <p>
            {staff.join(" & ")} ·{" "}
            {t(
              "Family and cosmetic dentistry",
              "Odontología familiar y estética",
            )}
          </p>
          <div className="row">
            <Clock size={18} /> 09:00 – 17:00 UTC{" "}
            <button onClick={() => open("contact")}>
              {contact}
              <ArrowRight size={16} />
            </button>
          </div>
          <p>
            Portfolio demo · Fictional clinic and reviews · Use sample data only
          </p>
        </div>
      </footer>
      <button className="bubble" ref={launcher} aria-expanded={page === "chat"}
        aria-label={page === "chat" ? t("Close chat", "Cerrar chat") : chat}
        onClick={() => page === "chat" ? closeChat() : open("chat")}>
        {page === "chat" ? <X size={26} /> : <><MessageCircle size={28} /><i /></>}
      </button>
      {page === "chat" ? (
        <MintChat t={t} names={names} book={book} open={open} close={closeChat} />
      ) : page && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) open("");
          }}
        >
          <div role="dialog" aria-modal="true" className={"panel " + page}>
            <button
              className="close"
              aria-label="Close"
              onClick={() => open("")}
            >
              <X />
            </button>
            {page === "menu" && (
              <div className="stack">
                {nav}
                {dash}
              </div>
            )}
            {page === "book" && (
              <>
                <h2>{v.id ? t("Reschedule", "Cambiar cita") : btn}</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    api({ ...v, type: "book" }, () => open("done"));
                  }}
                >
                  <select
                    aria-label="Service"
                    value={v.s}
                    onChange={(e) => update({ s: +e.target.value })}
                  >
                    {names.map((n, i) => (
                      <option key={i} value={i}>
                        {n} · ${prices[i]}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Dentist"
                    value={v.doc}
                    onChange={(e) => update({ doc: +e.target.value, time: "" })}
                  >
                    {staff.map((n, i) => (
                      <option key={i} value={i}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    aria-label="Date"
                    required
                    min={day()}
                    max={day(90)}
                    value={v.date}
                    onChange={(e) => update({ date: e.target.value, time: "" })}
                  />
                  <b>{t("Available times", "Horas disponibles")} · UTC</b>
                  <div className="row">
                    {slots.map((h) => (
                      <button
                        type="button"
                        className={h === v.time ? "dark" : "outline"}
                        key={h}
                        onClick={() => update({ time: h })}
                      >
                        {h}
                      </button>
                    ))}
                    {!slots.length &&
                      t("Choose another date or dentist", "Elige otra fecha")}
                  </div>
                  <input
                    required
                    placeholder={t("Full name", "Nombre")}
                    value={v.name}
                    onChange={(e) => update({ name: e.target.value })}
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={v.email}
                    onChange={(e) => update({ email: e.target.value })}
                  />
                  <label>
                    <input
                      type="checkbox"
                      checked={v.wa}
                      onChange={(e) => update({ wa: e.target.checked })}
                    />{" "}
                    WhatsApp {t("reminders", "recordatorios")}
                  </label>
                  <small>
                    Demo ·{" "}
                    {t(
                      "Use sample details. Messages go to the dashboard or configured test recipients.",
                      "Usa datos ficticios. Mensajes de prueba.",
                    )}
                  </small>
                  <button
                    disabled={busy || !slots.includes(v.time)}
                    className="primary"
                  >
                    {t("Confirm appointment", "Confirmar cita")}
                  </button>
                </form>
              </>
            )}
            {page === "done" && (
              <>
                <h2>{t("Visit confirmed", "Cita confirmada")}</h2>
                <p>
                  {names[v.s]} · {v.date} · {v.time} UTC
                </p>
                <button className="primary" onClick={() => open("visits")}>
                  {vis}
                </button>
              </>
            )}
            {page === "visits" && (
              <>
                <h2>{vis}</h2>
                {booking}
                {rows(visits.filter((x) => !x.sample))}
              </>
            )}
            {page === "contact" && (
              <>
                <h2>{contact}</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    api(
                      {
                        type: "lead",
                        ...Object.fromEntries(new FormData(e.target)),
                      },
                      () => open("thanks"),
                    );
                  }}
                >
                  <small>
                    Demo · {t("Use sample details only", "Usa datos ficticios")}
                  </small>
                  <input
                    required
                    name="name"
                    placeholder={t("Name", "Nombre")}
                  />
                  <input
                    required
                    name="contact"
                    type="email"
                    placeholder="Email"
                  />
                  <textarea
                    required
                    name="note"
                    placeholder={t("How can we help?", "¿Cómo podemos ayudar?")}
                  />
                  <button disabled={busy} className="primary">
                    {t("Send enquiry", "Enviar")}
                  </button>
                </form>
              </>
            )}
            {page === "thanks" && (
              <h2>{t("Enquiry received", "Consulta recibida")}</h2>
            )}
            {page === "admin" && (
              <>
                <h2>Clinic dashboard</h2>
                <small>
                  Demo workspace · Sample records plus this browser’s activity
                </small>
                <div className="row tabs">
                  {tabs.map((n, i) => (
                    <button
                      key={i}
                      className={tab === i ? "dark" : ""}
                      onClick={() => select(i)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                {tab === 0 && (
                  <>
                    <div className="row stats">
                      {[
                        [
                          "Revenue",
                          "$" + completed.reduce((a, x) => a + prices[x.s], 0),
                        ],
                        [
                          "Booked",
                          visits.filter((x) => x.status === "Booked").length,
                        ],
                        ["Completed", completed.length],
                        [
                          "Cancelled",
                          visits.filter((x) => x.status === "Cancelled").length,
                        ],
                      ].map(([n, k]) => (
                        <article key={n}>
                          {n}
                          <h2>{k}</h2>
                        </article>
                      ))}
                    </div>
                    <h3>Upcoming visits</h3>
                    {rows(
                      visits.filter((x) => x.status === "Booked").slice(0, 4),
                      true,
                    )}
                  </>
                )}
                {tab === 1 && (
                  <>
                    <div className="row">
                      {calendar}
                      {booking}
                    </div>
                    {rows(
                      visits.filter((x) => x.date === date),
                      true,
                    )}
                  </>
                )}
                {tab === 2 &&
                  d.leads.map((l, i) => (
                    <article key={i}>
                      <b>
                        {l.name} · {l.contact}
                      </b>
                      <p>{l.note}</p>
                      <select
                        value={l.status}
                        disabled={busy}
                        onChange={(e) =>
                          api({ type: "status", i, status: e.target.value })
                        }
                      >
                        {["New", "Contacted", "Converted", "Closed"].map(
                          (n) => (
                            <option key={n}>{n}</option>
                          ),
                        )}
                      </select>
                    </article>
                  ))}
                {tab === 3 && (
                  <>
                    {history.length ? history : <p>No chats yet.</p>}
                    {d.leads.map((l, i) => (
                      <article key={i}>
                        {l.name} · {l.note}
                      </article>
                    ))}
                  </>
                )}
                {tab === 4 && (
                  <>
                    {calendar}
                    {staff.map((n, doc) => (
                      <article className="row" key={doc}>
                        {n}
                        <button
                          className="outline"
                          disabled={busy || !date}
                          onClick={() => api({ type: "off", date, doc })}
                        >
                          {d.off[doc].includes(date)
                            ? "Off · Make available"
                            : "Available · Block day"}
                        </button>
                      </article>
                    ))}
                  </>
                )}
                {tab === 5 && (
                  <>
                    <p>
                      Hourly checks for visits within 24 hours. Sample visits
                      excluded from reminders.
                    </p>
                    {d.outbox.map((m, i) => (
                      <article key={i}>
                        {m.text}
                        <div>
                          Email · {m.email} / WhatsApp · {m.whatsapp}
                        </div>
                      </article>
                    ))}
                  </>
                )}
              </>
            )}
            {err && <p role="alert">{err}</p>}
            {busy && <small>…</small>}
          </div>
        </div>
      )}
    </>
  );
}
createRoot(document.querySelector("#root")).render(<App />);
