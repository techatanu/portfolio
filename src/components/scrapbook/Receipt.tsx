import { work } from "@content/data";

/** Paper receipt whose lines print one by one while it scrolls into view. */
export function Receipt() {
  const r = work.receipt;
  return (
    <div className="receipt-wrap">
      <div className="receipt" data-steps="print">
        <p className="receipt-title">{r.title}</p>
        <p className="receipt-sub">*** {r.sub} ***</p>
        <dl>
          {r.lines.map((line) => (
            <div key={line.label} className="receipt-line" data-step="">
              <dt>{line.label}</dt>
              <dd>{line.value}</dd>
            </div>
          ))}
          <div className="receipt-line receipt-total" data-step="">
            <dt>{r.total.label}</dt>
            <dd>{r.total.value}</dd>
          </div>
        </dl>
        <p className="receipt-thanks" data-step="">
          {r.thanks}
        </p>
      </div>
    </div>
  );
}
