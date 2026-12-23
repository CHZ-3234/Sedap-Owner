// Presence checks the Cashier/Cooker camera makes during a shift: `{ at, ok, reason }` on the attendance record.
// A real check is "ok"; "unlock" marks the face confirmation that reopened a locked panel.

export const REASON_LABEL = {
  ok: 'Joyida',
  none: "Yuz ko'rinmadi",
  many: 'Kadrda bir nechta yuz',
  other: 'Boshqa odam',
  camera: 'Kamera ishlamadi',
  unlock: 'Yuz tasdiqlandi, qulf ochildi',
}

export function summarizeChecks(record) {
  const checks = Array.isArray(record?.checks) ? record.checks : []
  const unlocks = checks.filter((check) => check.reason === 'unlock').length
  const real = checks.filter((check) => check.reason !== 'unlock')
  const missed = real.filter((check) => !check.ok).length
  return {
    checks,
    total: real.length,
    passed: real.length - missed,
    missed,
    // every unlock follows one lock: two misses in a row
    locks: unlocks + (record?.lockedAt && unlocks === 0 ? 1 : 0),
  }
}
