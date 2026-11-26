# Kipepeo.co.ke Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Catalog Integrity**: Only verified admins (`acherijoseph@gmail.com` with `email_verified == true` or an entry in `/admins/{uid}`) may create, modify, or delete `/products/{productId}`. Public shoppers can only read/list products where `isActive == true`.
2. **PII Isolation**: Customer PII (`email`, `phone`, `deliveryAddress`) lives strictly in `/users/{userId}/private/profile` and `/orders/{orderId}`. Neither collection permits blanket reads or unowned queries.
3. **Role Escalation Lock**: `/users/{userId}` strictly enforces `role == 'customer'` on creation and forbids updating `role` or `uid`.
4. **Atomic Order & Tracking Creation**: Creating `/orders/{orderId}` requires `request.auth.token.email_verified == true`, `incoming().userId == request.auth.uid`, `incoming().status == 'placed'`, and `existsAfter(/databases/$(database)/documents/orderTracking/$(incoming().trackingCode))`.
5. **Terminal State Locking**: Once an order reaches `delivered` or `cancelled`, non-admins cannot mutate it. Customers may only cancel an order while `existing().status == 'placed'`.
6. **Sanitized Public Tracking**: `/orderTracking/{trackingCode}` contains zero PII (no name, phone, email, or street address) and permits `get` by exact ID only (`allow list: if false;`).

## 2. Dirty Dozen Adversarial Payloads
1. **Unverified Email Order Write**: Authenticated user with `email_verified: false` attempts to create `/orders/ord_1` -> `PERMISSION_DENIED`.
2. **UID Spoofing on Order Create**: Verified user A sets `userId: "user_B"` in `/orders/ord_spoof` -> `PERMISSION_DENIED`.
3. **Role Self-Escalation**: Customer creates `/users/{uid}` with `role: "admin"` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Customer creates `/orders/ord_2` with extra ghost field `isFreeShippingOverride: true` -> `PERMISSION_DENIED`.
5. **Status Shortcutting**: Customer creates `/orders/ord_3` directly with `status: "delivered"` -> `PERMISSION_DENIED`.
6. **Orphaned Order Write**: Customer creates `/orders/ord_4` without batching `/orderTracking/{trackingCode}` -> `PERMISSION_DENIED`.
7. **Post-Delivery Tampering**: Customer attempts to update `/orders/ord_delivered` back to `status: "placed"` -> `PERMISSION_DENIED`.
8. **Cross-User PII Read**: User A attempts `get` on `/users/user_B/private/profile` -> `PERMISSION_DENIED`.
9. **Tracking Code Scraping**: Any user attempts `list` on `/orderTracking` -> `PERMISSION_DENIED`.
10. **Non-Admin Product Price Tampering**: Customer attempts `update` on `/products/prod_1` setting `priceKes: 1` -> `PERMISSION_DENIED`.
11. **ID Poisoning**: Attacker attempts `create` on `/orders/` with a 300-char invalid ID containing `$` -> `PERMISSION_DENIED`.
12. **Unbounded Array Exhaustion**: Admin or attacker submits `variants` array of 50 strings on `/products/prod_2` -> `PERMISSION_DENIED`.
