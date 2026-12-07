import { Wallet, Percent, Coins, TrendingDown, Calculator } from 'lucide-react';
import AmortizationSchedule from './AmortizationSchedule.jsx';
import { formatCurrency } from '../utils/emiCalculator.js';

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function Donut({ principalShare, interestShare }) {
  const principalLen = (principalShare / 100) * CIRCUMFERENCE;
  const interestLen  = (interestShare  / 100) * CIRCUMFERENCE;
  return (
    <div
      className="donut"
      role="img"
      aria-label={`Principal is ${principalShare.toFixed(1)}% and interest is ${interestShare.toFixed(1)}% of the total payment`}
    >
      <svg viewBox="0 0 140 140" width="100%" height="100%">
        <defs>
          <linearGradient id="grad-principal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="#7657F6" />
            <stop offset="100%" stopColor="#9B7FF8" />
          </linearGradient>
          <linearGradient id="grad-interest" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
        </defs>
        <circle cx="70" cy="70" r={RADIUS} className="donut__track" />
        <circle
          cx="70" cy="70" r={RADIUS} className="donut__principal"
          style={{ strokeDasharray: `${principalLen} ${CIRCUMFERENCE}` }}
          transform="rotate(-90 70 70)"
        />
        <circle
          cx="70" cy="70" r={RADIUS} className="donut__interest"
          style={{
            strokeDasharray: `${interestLen} ${CIRCUMFERENCE}`,
            strokeDashoffset: -principalLen,
          }}
          transform="rotate(-90 70 70)"
        />
      </svg>
      <div className="donut__center">
        <strong>{principalShare.toFixed(0)}%</strong>
        <span>principal</span>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value, tone }) {
  return (
    <div className="stat">
      <span className={`stat__icon stat__icon--${tone}`} aria-hidden="true"><Icon size={18} /></span>
      <div>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    </div>
  );
}

export default function EMIResult({ result }) {
  if (!result) {
    return (
      <section className="card card--empty" aria-live="polite" aria-labelledby="result-heading">
        <h2 id="result-heading" className="card__title">EMI Summary</h2>
        <div className="empty-state">
          <span className="empty-state__icon" aria-hidden="true"><Calculator size={28} /></span>
          <p className="empty-text">
            Enter a valid loan amount, interest rate and tenure to see your monthly EMI.
          </p>
        </div>
      </section>
    );
  }

  const interestShare  = (result.totalInterest / result.totalPayment) * 100;
  const principalShare = 100 - interestShare;
  const avgInterestPerEmi = result.totalInterest / result.months;
  const resultKey = `${result.emi}|${result.totalPayment}|${result.months}`;

  return (
    <section className="card card--sticky" aria-live="polite" aria-labelledby="result-heading">
      <h2 id="result-heading" className="card__title card__title-icon">
        <TrendingDown size={18} aria-hidden="true" />
        EMI Summary
      </h2>

      <div className="result-anim" key={resultKey}>
        <div className="emi-hero">
          <div className="emi-hero__glow"   aria-hidden="true" />
          <div className="emi-hero__glow-2" aria-hidden="true" />
          <span className="emi-hero__badge" aria-hidden="true">
            ✦ Monthly Instalment
          </span>
          <p className="emi-hero__label">You pay every month</p>
          <p className="emi-hero__value">{formatCurrency(result.emi)}</p>
          <p className="emi-hero__sub">
            ≈ {formatCurrency(avgInterestPerEmi)} interest + {formatCurrency(result.emi - avgInterestPerEmi)} principal per EMI on average
          </p>
        </div>

        <div className="breakdown">
          <Donut principalShare={principalShare} interestShare={interestShare} />
          <ul className="legend">
            <li>
              <span className="swatch swatch--principal" aria-hidden="true" />
              <span className="legend__text">
                Principal
                <strong>{formatCurrency(result.principal)}</strong>
                <span className="legend__share">{principalShare.toFixed(1)}%</span>
              </span>
            </li>
            <li>
              <span className="swatch swatch--interest" aria-hidden="true" />
              <span className="legend__text">
                Interest
                <strong>{formatCurrency(result.totalInterest)}</strong>
                <span className="legend__share">{interestShare.toFixed(1)}%</span>
              </span>
            </li>
          </ul>
        </div>

        <dl className="stats">
          <Stat icon={Wallet}      tone="navy"  label="Principal loan amount"    value={formatCurrency(result.principal)} />
          <Stat icon={Percent}     tone="blue"  label="Total interest payable"   value={formatCurrency(result.totalInterest)} />
          <Stat icon={Coins}       tone="green" label="Total payment"            value={formatCurrency(result.totalPayment)} />
          <Stat icon={TrendingDown} tone="navy" label="Interest per EMI (avg.)"  value={formatCurrency(avgInterestPerEmi)} />
        </dl>
      </div>

      <AmortizationSchedule result={result} />
    </section>
  );
}
