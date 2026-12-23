import React, { useState } from 'react';

const TARIFF_OPTIONS = [
  {
    value: 'standard-fixed',
    label: 'Standard Home Fixed — 0.31 €/kWh (12-Month Price Guarantee)',
  },
  {
    value: 'ev-night-dynamic',
    label: 'EV Smart Night-Charging — Dynamic Off-Peak Rebate',
  },
  {
    value: 'solar-feed-in',
    label: 'Solar Feed-In + Grid Balancing Tariff',
  },
  {
    value: 'heat-pump-flex',
    label: 'Heat Pump Flex Subsidy Tariff',
  },
];

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  dob: '',
  address: '',
  iban: '',
  password: '',
  tariffPlan: 'standard-fixed',
};

const SAMPLE_CUSTOMER = {
  fullName: 'Marcus Lindqvist',
  email: 'm.lindqvist@protonmail.com',
  phone: '+49 172 8493021',
  dob: '1987-09-14',
  address: 'Schlüterstraße 44, 10707 Berlin',
  iban: 'DE44 5001 0517 5407 3249 31',
  password: 'GridPortal#2026!User',
};

export default function App() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePrefill = () => {
    setErrorState(null);
    setForm((prev) => ({
      ...prev,
      ...SAMPLE_CUSTOMER,
    }));
  };

  const handleReset = () => {
    setConfirmation(null);
    setErrorState(null);
    setForm(INITIAL_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorState(null);

    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorState({
          status: res.status,
          message: data.error || 'Unexpected server error while activating contract.',
          reqId: data.reqId || 'unknown',
        });
        return;
      }

      setConfirmation(data);
    } catch {
      setErrorState({
        status: 503,
        message: 'Could not reach onboarding API.',
        reqId: 'network-err',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">⚡</span>
          <div>
            <div className="brand-name">VoltGrid Energy</div>
            <div className="brand-sub">Residential &amp; EV Tariff Portal</div>
          </div>
        </div>

        {!confirmation && (
          <button
            type="button"
            className="btn-ghost"
            onClick={handlePrefill}
            title="Populate sample household data for demo"
          >
            Prefill Sample ⚡
          </button>
        )}
      </header>

      <main className="card">
        {confirmation ? (
          <div className="success-view">
            <div className="success-badge">✓</div>
            <h1>Tariff Contract Activated</h1>
            <p className="lead">
              Welcome to VoltGrid, <strong>{confirmation.customerName}</strong>. Your household supply
              and SEPA direct-debit mandate are scheduled.
            </p>

            <dl className="summary-box">
              <div>
                <dt>Contract Reference</dt>
                <dd>{confirmation.contract?.contractId}</dd>
              </div>
              <div>
                <dt>Selected Tariff</dt>
                <dd>{confirmation.contract?.planLabel}</dd>
              </div>
              <div>
                <dt>Est. Monthly Advance</dt>
                <dd>€{confirmation.contract?.estimatedMonthlyEur?.toFixed(2)}</dd>
              </div>
            </dl>

            <button type="button" className="btn-secondary" onClick={handleReset}>
              ← Register Another Household
            </button>
          </div>
        ) : (
          <>
            {errorState && (
              <div className="error-banner" role="alert">
                <div className="error-title">
                  ⚠ Registration Failed — HTTP {errorState.status}
                </div>
                <div className="error-detail">
                  {errorState.message} Reference ID: <code>{errorState.reqId}</code>. Check server logs
                  for details.
                </div>
              </div>
            )}

            <div className="card-header">
              <h1>Switch to VoltGrid Smart Energy</h1>
              <p className="lead">
                Enter your supply details and SEPA direct debit account to set up your electricity or
                home EV tariff in two minutes.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="signup-form">
              <div className="field-grid">
                <label className="field">
                  <span>Full Name *</span>
                  <input
                    type="text"
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="Marcus Lindqvist"
                    required
                  />
                </label>

                <label className="field">
                  <span>Email Address *</span>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="m.lindqvist@protonmail.com"
                    required
                  />
                </label>

                <label className="field">
                  <span>Mobile Phone *</span>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+49 172 8493021"
                    required
                  />
                </label>

                <label className="field">
                  <span>Date of Birth *</span>
                  <input
                    type="date"
                    name="dob"
                    value={form.dob}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="field field-full">
                  <span>Meter Supply Address *</span>
                  <input
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Schlüterstraße 44, 10707 Berlin"
                    required
                  />
                </label>

                <label className="field">
                  <span>Direct Debit IBAN (SEPA) *</span>
                  <input
                    type="text"
                    name="iban"
                    value={form.iban}
                    onChange={handleChange}
                    placeholder="DE44 5001 0517 5407 3249 31"
                    required
                  />
                </label>

                <label className="field">
                  <span>Customer Portal Password *</span>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="••••••••••••"
                    required
                  />
                </label>

                <label className="field field-full">
                  <span>Tariff Plan *</span>
                  <select name="tariffPlan" value={form.tariffPlan} onChange={handleChange}>
                    {TARIFF_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? 'Activating Tariff…' : 'Activate Tariff & SEPA Mandate →'}
              </button>
            </form>
          </>
        )}
      </main>
    </div>
  );
}
