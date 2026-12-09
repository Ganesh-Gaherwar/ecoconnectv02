import { markAttendance, markAllPresent } from "../app/dashboard/actions";

type Reg = { id: string; name: string; phone: string; attended: boolean | null };

export default function AttendanceList({
  eventId,
  regs,
  started,
  cancelled,
}: {
  eventId: string;
  regs: Reg[];
  started: boolean;
  cancelled: boolean;
}) {
  const present = regs.filter((r) => r.attended === true).length;
  const absent = regs.filter((r) => r.attended === false).length;
  const unmarked = regs.length - present - absent;
  const canMark = started && !cancelled && regs.length > 0;

  return (
    <details className="att">
      <summary>
        Registered volunteers ({regs.length})
        {started && regs.length > 0 ? `, ${present} present` : ""}
      </summary>

      {regs.length === 0 && <p className="att-note">No sign-ups yet.</p>}
      {regs.length > 0 && !started && !cancelled && (
        <p className="att-note">You can mark attendance once the event starts.</p>
      )}

      {canMark && (
        <div className="att-bar">
          <span>
            {present} present, {absent} absent, {unmarked} not marked
          </span>
          {unmarked > 0 && (
            <form action={markAllPresent}>
              <input type="hidden" name="event_id" value={eventId} />
              <button className="btn btn-ghost btn-sm">Mark all present</button>
            </form>
          )}
        </div>
      )}

      {regs.map((r) => (
        <div key={r.id} className="att-row">
          <div>
            <b>{r.name}</b>
            <a href={`tel:${r.phone}`} className="att-phone">
              {r.phone}
            </a>
          </div>
          {canMark ? (
            <form action={markAttendance} className="att-btns">
              <input type="hidden" name="reg_id" value={r.id} />
              <button
                name="value"
                value={r.attended === true ? "clear" : "present"}
                className={`btn btn-sm ${r.attended === true ? "btn-primary" : "btn-ghost"}`}
              >
                Present
              </button>
              <button
                name="value"
                value={r.attended === false ? "clear" : "absent"}
                className={`btn btn-sm ${r.attended === false ? "att-absent" : "btn-ghost"}`}
              >
                Absent
              </button>
            </form>
          ) : (
            r.attended !== null && (
              <span className="att-status">{r.attended ? "Present" : "Absent"}</span>
            )
          )}
        </div>
      ))}
    </details>
  );
}