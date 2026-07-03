import React, { useState } from "react";
import { Card, Button, Badge, EmptyState, fmtNum } from "../components/ui";
import { getActivity, clearActivity, toCsv } from "../lib/activity";

export default function Activity() {
  const [rows, setRows] = useState(getActivity());

  const exportCsv = () => {
    const csv = toCsv(rows);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "defi-nexus-activity.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const clear = () => { clearActivity(); setRows([]); };

  return (
    <div>
      <div className="spread">
        <div><h2>Activity</h2><p style={{ margin: 0 }}>Your transaction & simulation history (stored locally).</p></div>
        <div className="row gap-sm">
          <Button size="sm" variant="ghost" onClick={exportCsv} disabled={!rows.length}>⬇ Export CSV</Button>
          <Button size="sm" variant="ghost" onClick={clear} disabled={!rows.length}>Clear</Button>
        </div>
      </div>

      <Card style={{ marginTop: 16 }}>
        {rows.length === 0 ? (
          <EmptyState icon="📜" title="No activity yet">
            Deposit or withdraw on the Lending page and your transactions will appear here.
          </EmptyState>
        ) : (
          <table>
            <thead>
              <tr><th>Time</th><th>Type</th><th>Detail</th><th>Amount</th><th>Status</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="muted">{new Date(r.timestamp).toLocaleString()}</td>
                  <td><strong>{r.type}</strong></td>
                  <td className="muted">{r.detail}</td>
                  <td className="mono">{r.amount != null ? fmtNum(r.amount) : "—"}</td>
                  <td><Badge tone="green">{r.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
