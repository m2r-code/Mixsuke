# Mixsuke Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: All unmapped paths are denied for read and write.
2. **Order Ownership & PII Isolation**: Every document in `/orders/{orderId}` contains customer PII (`customerName`, `customerPhone`, `deliveryAddress`). Read (`get`, `list`) is strictly restricted to the authenticated owner (`existing().ownerId == request.auth.uid`) or verified store admin (`gokil.coffeeburger@gmail.com` with `email_verified == true`).
3. **Verified Identity**: Write operations require `request.auth != null` and `request.auth.token.email_verified == true`.
4. **Path Hardening**: All single-document operations validate `isValidId(orderId)` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).
5. **Temporal Integrity**: `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on create and update.
6. **Strict Schema & Bounds**: Exact key allowlisting on create (`hasAll` + `hasOnly`), bounded string sizes, integer bounds on `itemCount` (`1..100`) and `totalAmount` (`1000..10000000`), and bounded `items` array (`1..20` entries, first element verified as map).
7. **Action-Based Updates & Terminal State Locking**: Non-admin updates can only transition `status` (e.g., cancel pending order) via `affectedKeys().hasOnly(['status', 'updatedAt'])` and cannot modify terminal states (`completed` or `cancelled`). Verified store admin can manage status transitions.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Create**: Anonymous user attempts to create an order.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` tries to create an order.
3. **Identity Spoofing (Owner Mismatch)**: User A creates an order with `ownerId: "user-b"`.
4. **Shadow Field Injection**: Create payload includes an undocumented ghost field `isPaid: true` or `discountOverride: 100`.
5. **Path ID Poisoning**: Document ID contains spaces/path traversal or exceeds 128 chars.
6. **Forged Timestamp**: Create payload sends client timestamp instead of `request.time`.
7. **PII Blanket Read**: User B attempts `get` on User A's order containing phone/address.
8. **Query Scraping (`list`)**: User B runs an unfiltered list query on `/orders`.
9. **Array Bombing**: Order `items` array contains 25 elements (exceeds max 20) or empty array `[]`.
10. **Value Poisoning on Update**: User updates `status` with a boolean `true` or 200-char string.
11. **Terminal State Bypass**: User tries to change a `completed` order back to `pending`.
12. **Admin Email Spoofing**: User claims admin email with `email_verified: false`.
