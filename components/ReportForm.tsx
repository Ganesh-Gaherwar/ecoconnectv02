import { saveReport } from "../app/dashboard/actions";

type E = {
  id: string;
  kg_waste: number | null;
  trees_planted: number | null;
  report_text: string | null;
};

export default function ReportForm({
  e,
  started,
  cancelled,
  present,
  total,
}: {
  e: E;
  started: boolean;
  cancelled: boolean;
  present: number;
  total: number;
}) {
  if (cancelled) return null;
  const has = e.report_text || e.kg_waste != null || e.trees_planted != null;
  const input = "w-full rounded border p-2";
  const label = "mt-2 block text-sm text-gray-600";

  return (
    <details className="att">
      <summary>{has ? "Edit event report" : "Add event report"}</summary>
      {!started ? (
        <p className="att-note">You can add a report once the event starts.</p>
      ) : (
        <form action={saveReport} style={{ marginTop: 8 }}>
          <input type="hidden" name="id" value={e.id} />
          <p className="att-note">
            {present} of {total} volunteers are marked present. The report is public on the event page.
          </p>
          <label className={label}>Waste collected in kg (optional)</label>
          <input name="kg_waste" type="number" min={0} step="0.1" defaultValue={e.kg_waste ?? ""} className={input} />
          <label className={label}>Trees planted (optional)</label>
          <input name="trees_planted" type="number" min={0} step="1" defaultValue={e.trees_planted ?? ""} className={input} />
          <label className={label}>What happened? (optional, up to 1000 characters)</label>
          <textarea
            name="report_text"
            rows={4}
            maxLength={1000}
            defaultValue={e.report_text ?? ""}
            className={input}
            placeholder="A short summary of the event and a thank you to volunteers."
          />
          <button className="btn btn-primary btn-sm" style={{ marginTop: 10 }}>
            Save report
          </button>
        </form>
      )}
    </details>
  );
}