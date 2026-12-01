/**
 * Security Rules Verification Specification (Dirty Dozen Payloads)
 * Designed for verification against @firebase/rules-unit-testing when running emulator tests.
 */
export const dirtyDozenPayloads = [
  { name: 'unauthenticated-create', auth: null, path: 'users/u1/expenses/e1', op: 'create' },
  { name: 'unverified-email', auth: { uid: 'u1', token: { email_verified: false } }, path: 'users/u1/expenses/e1', op: 'create' },
  { name: 'cross-user-read', auth: { uid: 'u2', token: { email_verified: true } }, path: 'users/u1/expenses/e1', op: 'get' },
  { name: 'identity-spoof', auth: { uid: 'u1', token: { email_verified: true } }, data: { userId: 'u2' }, op: 'create' },
  { name: 'ghost-field', auth: { uid: 'u1', token: { email_verified: true } }, data: { isAdmin: true }, op: 'create' },
  { name: 'id-poisoning', auth: { uid: 'u1', token: { email_verified: true } }, path: 'users/u1/expenses/bad$id', op: 'create' },
  { name: 'string-exhaustion', auth: { uid: 'u1', token: { email_verified: true } }, data: { description: 'x'.repeat(200) }, op: 'create' },
  { name: 'negative-amount', auth: { uid: 'u1', token: { email_verified: true } }, data: { amount: -50 }, op: 'create' },
  { name: 'timestamp-forgery', auth: { uid: 'u1', token: { email_verified: true } }, data: { createdAt: new Date(0) }, op: 'create' },
  { name: 'immutable-mutation', auth: { uid: 'u1', token: { email_verified: true } }, data: { userId: 'u2' }, op: 'update' },
  { name: 'invalid-enum', auth: { uid: 'u1', token: { email_verified: true } }, data: { cycle: 'other' }, op: 'create' },
  { name: 'user-enumeration', auth: { uid: 'u1', token: { email_verified: true } }, path: 'users', op: 'list' },
];
