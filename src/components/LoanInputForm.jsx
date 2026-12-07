import { RotateCcw, CalendarClock, IndianRupee, Percent, Clock } from 'lucide-react';
import { LIMITS, formatWholeCurrency } from '../utils/emiCalculator.js';

function Slider({ label, min, max, step, value, onChange, minLabel, maxLabel }) {
  const num = Number(String(value).replace(/,/g, ''));
  const current = value !== '' && Number.isFinite(num) ? Math.min(Math.max(num, min), max) : min;
  const pct = ((current - min) / (max - min)) * 100;
  return (
    <div className="slider">
      <input
        type="range"
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={step}
        value={current}
        style={{ '--pct': `${pct}%` }}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="slider__ends"><span>{minLabel}</span><span>{maxLabel}</span></div>
    </div>
  );
}

function Field({ id, label, labelIcon, hint, error, prefix, suffix, extra, slider, ...inputProps }) {
  const messageId = `${id}-message`;
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {labelIcon && <span className="field__label-icon" aria-hidden="true">{labelIcon}</span>}
        {label}
      </label>
      <div className="field__row">
        <div className={`input-wrap${error ? ' input-wrap--error' : ''}`}>
          {prefix && <span className="input-wrap__adornment" aria-hidden="true">{prefix}</span>}
          <input
            id={id}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={messageId}
            {...inputProps}
          />
          {suffix && <span className="input-wrap__adornment" aria-hidden="true">{suffix}</span>}
        </div>
        {extra}
      </div>
      {slider}
      <p id={messageId} className={error ? 'field__error' : 'field__hint'} role={error ? 'alert' : undefined}>
        {error || hint}
      </p>
    </div>
  );
}

function UnitToggle({ unit, onChange }) {
  return (
    <div className="unit-toggle" role="radiogroup" aria-label="Tenure unit">
      {['months', 'years'].map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={unit === option}
          className={`unit-toggle__option${unit === option ? ' is-active' : ''}`}
          onClick={() => onChange(option)}
        >
          {option === 'months' ? 'Months' : 'Years'}
        </button>
      ))}
    </div>
  );
}

export default function LoanInputForm({ values, errors, touched, onChange, onBlur, onUnitChange, onReset }) {
  const visibleError = (field) => (touched[field] || values[field] !== '' ? errors[field] : undefined);
  const bind = (field) => ({
    value: values[field],
    onChange: (e) => onChange(field, e.target.value),
    onBlur: () => onBlur(field),
  });
  const years = values.unit === 'years';

  return (
    <section className="card" aria-labelledby="loan-details-heading">
      <div className="card__head">
        <h2 id="loan-details-heading" className="card__title card__title-icon">
          <CalendarClock size={18} aria-hidden="true" />
          Loan Details
        </h2>
        <button type="button" className="button button--ghost" onClick={onReset} aria-label="Reset all fields">
          <RotateCcw size={14} className="reset-icon" aria-hidden="true" /> Reset
        </button>
      </div>
      <form onSubmit={(e) => e.preventDefault()} noValidate>
        <Field
          id="amount"
          label="Loan Amount"
          labelIcon={<IndianRupee size={14} />}
          prefix="₹"
          placeholder="e.g. 5,00,000"
          hint={`${formatWholeCurrency(LIMITS.MIN_AMOUNT)} – ${formatWholeCurrency(LIMITS.MAX_AMOUNT)}`}
          error={visibleError('amount')}
          slider={
            <Slider label="Loan amount" min={LIMITS.MIN_AMOUNT} max={LIMITS.MAX_AMOUNT} step={1000}
              value={values.amount} onChange={(v) => onChange('amount', v)}
              minLabel="₹1,000" maxLabel="₹1 Cr" />
          }
          {...bind('amount')}
        />
        <Field
          id="rate"
          label="Annual Interest Rate"
          labelIcon={<Percent size={14} />}
          suffix="%"
          placeholder="e.g. 10.5"
          hint={`0% to ${LIMITS.MAX_RATE}% per year. Decimals allowed.`}
          error={visibleError('rate')}
          slider={
            <Slider label="Interest rate" min={0} max={40} step={0.25}
              value={values.rate} onChange={(v) => onChange('rate', v)}
              minLabel="0%" maxLabel="40%" />
          }
          {...bind('rate')}
        />
        <Field
          id="tenure"
          label="Loan Tenure"
          labelIcon={<Clock size={14} />}
          prefix={<CalendarClock size={17} />}
          placeholder={years ? 'e.g. 5' : 'e.g. 60'}
          hint={`Up to ${LIMITS.MAX_TENURE_MONTHS / 12} years. Years are converted to months.`}
          error={visibleError('tenure')}
          extra={<UnitToggle unit={values.unit} onChange={onUnitChange} />}
          slider={
            <Slider label="Tenure" min={1} max={years ? 40 : 480} step={1}
              value={values.tenure} onChange={(v) => onChange('tenure', v)}
              minLabel={years ? '1 yr' : '1 mo'} maxLabel={years ? '40 yrs' : '480 mo'} />
          }
          {...bind('tenure')}
        />
      </form>
    </section>
  );
}
