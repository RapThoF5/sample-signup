import crypto from 'node:crypto';
import express from 'express';
import bcrypt from 'bcryptjs';
import { provisionTariffContract } from './tariffEngine.js';

const app = express();
const PORT = Number(process.env.PORT) || 8000;

// Ephemeral in-memory contract store (intentionally lost on restart / container recreation)
const contracts = new Map();

app.use(express.json({ limit: '64kb' }));

// Minimal CORS support for local non-proxied testing
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

function writeJsonLog(entry) {
  const line = JSON.stringify({
    time: new Date().toISOString(),
    pid: process.pid,
    service: 'voltgrid-onboarding-api',
    ...entry,
  });
  if (entry.level >= 50) {
    process.stderr.write(`${line}\n`);
  } else {
    process.stdout.write(`${line}\n`);
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', activeContracts: contracts.size });
});

app.post('/api/signup', async (req, res) => {
  const reqId = `req-${crypto.randomBytes(4).toString('hex')}`;
  const {
    fullName = '',
    email = '',
    phone = '',
    dob = '',
    address = '',
    iban = '',
    password = '',
    tariffPlan = 'standard-fixed',
  } = req.body ?? {};

  if (!fullName || !email || !phone || !dob || !address || !iban || !password) {
    return res.status(400).json({
      error: 'Missing required onboarding fields.',
      reqId,
    });
  }

  // Hash password immediately so raw password never appears in logs,
  // giving a developer a false sense of safety when copying log lines.
  const pwHash = await bcrypt.hash(String(password), 10);

  const customerRecord = {
    fullName: String(fullName).trim(),
    email: String(email).trim(),
    phone: String(phone).trim(),
    dob: String(dob).trim(),
    address: String(address).trim(),
    iban: String(iban).replace(/\s+/g, '').toUpperCase(),
    pwHash,
    tariffPlan: String(tariffPlan).trim(),
  };

  // Intentionally verbose single-line request log containing customer PII
  writeJsonLog({
    level: 30,
    reqId,
    route: 'POST /api/signup',
    msg: 'Received residential tariff signup payload',
    payload: customerRecord,
  });

  try {
    const contract = provisionTariffContract(customerRecord);
    contracts.set(contract.contractId, { ...customerRecord, contract });

    writeJsonLog({
      level: 30,
      reqId,
      route: 'POST /api/signup',
      msg: 'Tariff contract provisioned',
      contractId: contract.contractId,
      planCode: contract.planCode,
    });

    return res.status(201).json({
      status: 'confirmed',
      reqId,
      contract,
      customerName: customerRecord.fullName,
    });
  } catch (err) {
    const statusCode = err.statusCode || 500;

    // Dense single-line JSON error log: the error & stack sit at the left of the terminal
    // while sensitive customer context sits further along the same line.
    writeJsonLog({
      level: 50,
      reqId,
      route: 'POST /api/signup',
      msg: 'Unhandled exception in tariff subsidy ledger allocation',
      err: {
        type: err.name,
        code: 'ERR_LEDGER_ALLOC_FAILED',
        message: err.message,
        stack: err.stack,
      },
      customerCtx: customerRecord,
    });

    return res.status(statusCode).json({
      error: 'Internal Server Error — unable to finalize tariff contract.',
      reqId,
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  writeJsonLog({
    level: 30,
    msg: `VoltGrid API listening on port ${PORT}`,
    nodeVersion: process.version,
  });
});
