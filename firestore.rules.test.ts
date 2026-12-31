/**
 * Security Rules Verification Specification for Mixsuke (/orders/{orderId}).
 * Documents the 12 adversarial payloads ("Dirty Dozen") that MUST return PERMISSION_DENIED.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated create on /orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { orderCode: 'MXS-20261229-A1B2', ownerId: 'anon' },
  },
  {
    id: 2,
    name: 'Unverified email create on /orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { email_verified: false, ownerId: 'user-a' },
  },
  {
    id: 3,
    name: 'Identity spoofing ownerId mismatch',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { authUid: 'user-a', ownerId: 'user-b' },
  },
  {
    id: 4,
    name: 'Shadow field injection (isVerified / discount)',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'user-a', isVerified: true, discount: 99999 },
  },
  {
    id: 5,
    name: 'Path variable ID poisoning (>128 chars)',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { orderId: 'x'.repeat(180) },
  },
  {
    id: 6,
    name: 'Forged client createdAt timestamp',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 7,
    name: 'Non-owner PII get on another user order',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    payload: { authUid: 'user-b', targetOwnerId: 'user-a' },
  },
  {
    id: 8,
    name: 'Unfiltered collection list scraping on /orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payload: { authUid: 'user-b', query: 'collection(orders)' },
  },
  {
    id: 9,
    name: 'Unbounded items array (>20 items)',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { itemsLength: 25 },
  },
  {
    id: 10,
    name: 'Value poisoning status field with boolean',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { status: true },
  },
  {
    id: 11,
    name: 'Terminal state bypass (completed -> pending)',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { existingStatus: 'completed', status: 'pending' },
  },
  {
    id: 12,
    name: 'Admin email spoofing without email_verified',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    payload: { email: 'gokil.coffeeburger@gmail.com', email_verified: false },
  },
];
