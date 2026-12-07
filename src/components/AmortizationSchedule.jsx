import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { buildAmortizationSchedule, formatCurrency } from '../utils/emiCalculator.js';

export default function AmortizationSchedule({ result }) {
  const [open, setOpen] = useState(false);

  const rows = useMemo(
    () => (result ? buildAmortizationSchedule(result) : []),
    [result]
  );

  if (!result) return null;

  return (
    <div className="schedule">
      <button
        type="button"
        className="schedule__toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span>Amortization schedule</span>
        <span className="schedule__meta">{result.months} payments</span>
        <ChevronDown size={18} className={`schedule__chevron${open ? ' is-open' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="schedule__table-wrap">
          <table className="schedule__table">
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col" className="num">Payment</th>
                <th scope="col" className="num">Principal</th>
                <th scope="col" className="num">Interest</th>
                <th scope="col" className="num">Balance</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.month}>
                  <td>{row.month}</td>
                  <td className="num">{formatCurrency(row.payment)}</td>
                  <td className="num">{formatCurrency(row.principal)}</td>
                  <td className="num">{formatCurrency(row.interest)}</td>
                  <td className="num">{formatCurrency(row.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
