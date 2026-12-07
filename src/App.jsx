import { useMemo, useState } from 'react';
import Header from './components/Header.jsx';
import LoanInputForm from './components/LoanInputForm.jsx';
import EMIResult from './components/EMIResult.jsx';
import AnimatedBackground from './components/AnimatedBackground.jsx';
import { calculateEMI, validateInputs } from './utils/emiCalculator.js';

const INITIAL_VALUES = { amount: '', rate: '', tenure: '', unit: 'years' };

export default function App() {
  const [values, setValues]   = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});

  // Results recalculate instantly, and only when every input is valid.
  const { errors, result } = useMemo(() => {
    const { errors, values: parsed } = validateInputs(values);
    return { errors, result: parsed ? calculateEMI(parsed) : null };
  }, [values]);

  const handleChange = (field, value) => setValues((prev) => ({ ...prev, [field]: value }));
  const handleBlur   = (field)        => setTouched((prev) => ({ ...prev, [field]: true }));
  const handleReset  = () => { setValues(INITIAL_VALUES); setTouched({}); };

  return (
    <div className="page">
      {/* Animated light background — sits behind everything, starts below banner */}
      <AnimatedBackground />

      <div className="banner">
        <div className="banner__blob banner__blob--1" aria-hidden="true" />
        <div className="banner__blob banner__blob--2" aria-hidden="true" />
        <div className="banner__blob banner__blob--3" aria-hidden="true" />
        <div className="banner__streak banner__streak--1" aria-hidden="true" />
        <div className="banner__streak banner__streak--2" aria-hidden="true" />
        <div className="banner__inner">
          <Header />
        </div>
      </div>

      <main className="layout">
        <LoanInputForm
          values={values}
          errors={errors}
          touched={touched}
          onChange={handleChange}
          onBlur={handleBlur}
          onUnitChange={(unit) => handleChange('unit', unit)}
          onReset={handleReset}
        />
        <EMIResult result={result} />
      </main>
    </div>
  );
}
