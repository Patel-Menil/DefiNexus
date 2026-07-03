// Lightweight local activity/transaction log (stands in for the §4 transactions table).
const KEY = "defi-nexus-activity";

export function getActivity() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function addActivity(entry) {
  const list = getActivity();
  const item = {
    id: `${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    timestamp: new Date().toISOString(),
    status: "success",
    ...entry,
  };
  list.unshift(item);
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)));
  return item;
}

export function clearActivity() {
  localStorage.removeItem(KEY);
}

export function toCsv(rows) {
  const header = ["timestamp", "type", "detail", "amount", "hash", "status"];
  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push(
      [r.timestamp, r.type, `"${r.detail || ""}"`, r.amount ?? "", r.hash || "", r.status].join(",")
    );
  }
  return lines.join("\n");
}
