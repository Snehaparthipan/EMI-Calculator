# Smart Loan EMI Calculator

A premium fintech-style React app that calculates monthly EMI, total interest, and total payment for a loan.

## Features

- Live EMI calculation as you type — no page reload
- Indian Rupee formatting via `Intl.NumberFormat('en-IN')`
- Tenure input in months or years (converted to months internally)
- Inline validation with clear error messages
- 0% interest handled correctly — no NaN or Infinity
- Amortization schedule (expandable, month-by-month breakdown)
- Animated aurora background with cursor-tracking parallax orbs
- Responsive layout — works on mobile, tablet, and desktop
- Keyboard accessible, respects `prefers-reduced-motion`

## Tech Stack

- React 18 — functional components, `useState`, `useMemo`
- Vite — dev server and production build
- Lucide React — icons
- Plain CSS3 — no UI framework

## Getting Started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build → dist/
npm test         # unit tests (Node built-in test runner)
```

## Project Structure

```
src/
  components/
    Header.jsx
    LoanInputForm.jsx
    EMIResult.jsx
    AmortizationSchedule.jsx
    AnimatedBackground.jsx
    AnimatedBackground.css
  utils/
    emiCalculator.js
    emiCalculator.test.js
  App.jsx
  App.css
  index.css
  main.jsx
```

## EMI Formula

```
EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1]
```

| Symbol | Meaning |
|--------|---------|
| P | Principal loan amount |
| r | Monthly rate = annual rate ÷ 12 ÷ 100 |
| n | Number of monthly instalments |

For 0% interest: `EMI = P / n`

## Limits

| Field | Min | Max |
|-------|-----|-----|
| Loan amount | ₹1,000 | ₹1,00,00,000 |
| Interest rate | 0% | 100% |
| Tenure | 1 month | 480 months (40 years) |
