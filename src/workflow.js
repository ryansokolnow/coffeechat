export const defaultVoice = {
  sender: "Ryan",
  intro: "I’m exploring finance internships this summer.",
  closing: "Thanks",
  sample: "",
};

export function template({ name, firm, role, note, sources }, voice) {
  return {
    subject: "Quick question about " + firm,
    body: [
      "Hi " + name.split(" ")[0] + ",",
      voice.intro + (note && !sources?.length ? " " + note : ""),
      "Would you have 15 minutes next week to chat about your path to " +
        firm +
        " and what your day-to-day is like as " +
        (/^[aeiou]/i.test(role) ? "an " : "a ") +
        role +
        "?",
      voice.closing + ",\n" + voice.sender,
    ].join("\n\n"),
  };
}

export function edit(contact, changes) {
  return { ...contact, ...changes, exportedTo: undefined, approved: false };
}
export function ready(c) {
  return Boolean(c.email.trim() && c.subject.trim() && c.body.trim());
}
export function approve(c) {
  if (!ready(c)) throw Error("Missing email, subject or body");
  return { ...c, approved: true };
}
export function compose(c) {
  if (!c.approved || !ready(c)) throw Error("Review the draft first");
  return (
    "mailto:" +
    encodeURIComponent(c.email).replace("%40", "@") +
    "?subject=" +
    encodeURIComponent(c.subject) +
    "&body=" +
    encodeURIComponent(c.body)
  );
}
export function examples() {
  return [
    [
      "Maya Chen",
      "Northstar Capital",
      "Investment Banking Analyst",
      "I saw your team works on healthcare deals, and I’d love to hear how you decided to specialize in that space.",
    ],
    [
      "James Patel",
      "Meridian Partners",
      "Equity Research Associate",
      "I’m curious how you approach your first few weeks covering a new company.",
    ],
    [
      "Sofia Brooks",
      "Summit Ridge",
      "Private Equity Analyst",
      "I’d love to hear how you made the move from banking to private equity.",
    ],
    ["Alex Morgan", "Harbor Lane", "Credit Analyst", ""],
    ["Lena Park", "Brookfield Point", "Portfolio Analyst", ""],
  ].map(([name, firm, role, note], id) => {
    const contact = {
      name,
      firm,
      role,
      note,
      id,
      email: name.split(" ")[0].toLowerCase() + "@example.com",
      link: "",
      demo: true,
    };
    return {
      ...contact,
      ...(note ? template(contact, defaultVoice) : { body: "", subject: "" }),
      approved: false,
    };
  });
}
