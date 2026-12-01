# Security Specification — FluxoFin Firestore Rules

## 1. Data Invariants
1. All financial records (`/users/{userId}/payroll/{payrollId}`, `/users/{userId}/expenses/{expenseId}`, `/users/{userId}/investments/{investmentId}`) belong strictly to a verified authenticated user (`request.auth.uid == userId` and `request.auth.token.email_verified == true`).
2. Every child record requires the parent `/users/{userId}` document to exist (`Master Gate` via `exists()`).
3. `userId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. All strings enforce bounded `.size()` checks; all IDs match `^[a-zA-Z0-9_\-]+$`; all amounts are non-negative numbers.
5. No unauthenticated reads, no cross-user reads or list scraping (`allow list` evaluates `resource.data.userId == request.auth.uid`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: `request.auth == null` attempting to create `/users/u1/expenses/e1` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: `request.auth.uid == 'u1'` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Cross-User Read/Write**: `u2` attempting `get` or `list` on `/users/u1/expenses` -> `PERMISSION_DENIED`.
4. **Identity Spoofing on Create**: `u1` creating expense under `/users/u1/expenses/e1` with `userId: 'u2'` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: `u1` creating expense with extra `isAdmin: true` field -> `PERMISSION_DENIED` (`hasOnly()`).
6. **ID Poisoning**: Creating `/users/u1/expenses/invalid$id!` or 200-char ID -> `PERMISSION_DENIED` (`isValidId`).
7. **String Exhaustion**: `description` with 500 characters (`> 150`) -> `PERMISSION_DENIED`.
8. **Negative Financial Value**: `amount: -100` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: `createdAt` set to past client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
10. **Immutable Field Mutation**: Updating `userId` or `createdAt` on an existing expense -> `PERMISSION_DENIED`.
11. **Invalid Enum Injection**: `cycle: 'crypto'` or `status: 'cancelled'` -> `PERMISSION_DENIED`.
12. **User Enumeration**: Calling `list` on `/users` collection -> `PERMISSION_DENIED`.
