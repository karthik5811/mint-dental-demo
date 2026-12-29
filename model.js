export const services = [
    "General Dentistry",
    "Teeth Whitening",
    "Clear Aligners",
    "Dental Implants",
  ],
  prices = [95, 250, 1800, 1200],
  staff = ["Dr. Ava Chen", "Dr. Theo Park"],
  hours = ["09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];
export function day(n = 0) {
  return new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
}
export function seed() {
  return {
    visits: [
      "Lily James",
      "Sam Lee",
      "Anna Roy",
      "Lucas Diaz",
      "Emily Kim",
      "Ben Shah",
      "Nina Cole",
      "Noah King",
    ].map((name, i) => ({
      name,
      id: String(i),
      email: "demo@example.com",
      date: day([-3, -2, -1, 1, 1, 1, 2, 3][i]),
      time: hours[i % 7],
      doc: i % 2,
      s: i % 4,
      status: i < 3 ? "Completed" : "Booked",
      sample: true,
    })),
    off: [[], []],
    leads: [
      {
        name: "Alex Green",
        contact: "alex@example.com",
        note: "Interested in whitening",
        status: "New",
      },
    ],
    messages: [],
    outbox: [],
  };
}
export function available(d, v) {
  return (
    staff[v.doc] &&
    services[v.s] &&
    hours.includes(v.time) &&
    v.date >= day() &&
    v.date <= day(90) &&
    Date.parse(v.date + "T" + v.time + "Z") > Date.now() &&
    !d.off[v.doc].includes(v.date) &&
    !d.visits.some(
      (x) =>
        x.id !== v.id &&
        x.status !== "Cancelled" &&
        x.date === v.date &&
        x.time === v.time &&
        x.doc === v.doc,
    )
  );
}
