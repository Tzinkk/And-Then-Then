# Security Specification — And Then &Then Wine Catalog

## Data Invariants
1. Public catalog items in `/wines/{wineId}` contain zero PII and require `visibility == 'public'`.
2. Only the verified shop owner (`request.auth.token.email_verified == true && request.auth.token.email == 'thawzinkoko11998@gmail.com'`) or an explicitly listed UID in `/admins/{uid}` may create, update, or delete wines or initialize `/meta/catalog`.
3. `createdBy` must equal `request.auth.uid` on create and is immutable on update.
4. `createdAt` must equal `request.time` on create and is immutable on update.
5. `updatedAt` must equal `request.time` on both create and update.
6. `stockStatus` is strictly constrained to `'in_stock'` or `'out_of_stock'`.
7. `priceThb` must be a positive number (`> 0 && <= 10000000`).
8. Document IDs must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters long.
9. Shadow/extra fields are rejected via `keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.

## Dirty Dozen Adversarial Payloads (all must return PERMISSION_DENIED)
1. Unauthenticated `create` on `/wines/fake-1`
2. Authenticated non-owner `create` on `/wines/fake-2`
3. Unverified email spoofing owner address creating `/wines/fake-3` (`email_verified: false`)
4. Owner `create` with shadow field `isFeatured: true`
5. Owner `create` with oversized `name` (> 140 chars)
6. Owner `create` with invalid `stockStatus: "sold"`
7. Owner `create` with negative `priceThb: -500`
8. Owner `create` with poisoned path ID `/wines/bad$id!!`
9. Owner `update` attempting to mutate immutable `createdBy`
10. Owner `update` attempting to spoof `updatedAt` with client timestamp
11. Non-owner `update` flipping `stockStatus` from `in_stock` to `out_of_stock`
12. Non-owner `delete` on `/wines/barolo-borgogno-2018`
