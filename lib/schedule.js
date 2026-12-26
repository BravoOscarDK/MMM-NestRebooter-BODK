const days = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
const danish = ["søndag","mandag","tirsdag","onsdag","torsdag","fredag","lørdag"];

function schedule(modules) {
  const entries = modules?.filter(m => m.module === "MMM-NestRebooter-BODK" && !m.disabled);
  if (entries?.length !== 1) return {mode:"invalid"};
  const {day, time} = entries[0].config || {};
  if (day === undefined && time === undefined) return {mode:"off"};
  const name = typeof day === "string" ? day.trim().toLowerCase() : "";
  const index = Math.max(days.indexOf(name), danish.indexOf(name));
  if (typeof time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
      (index < 0 && !["all","alle","alle dage"].includes(name))) return {mode:"invalid"};
  return {mode:"active", day:index, time};
}

function due(plan, now) {
  return plan.mode === "active" && (plan.day === -1 || plan.day === now.getDay()) &&
    plan.time === now.toTimeString().slice(0,5);
}

module.exports = {schedule, due};
