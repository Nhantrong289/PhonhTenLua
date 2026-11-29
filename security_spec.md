# Security Specification - CosmoCraft 3D

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can ONLY be read, created, or updated by the authenticated, non-anonymous user whose `request.auth.uid == userId`.
2. `UserProfile.uid` must always equal `request.auth.uid` and remain immutable after creation.
3. `UserProfile.createdAt` must equal `request.time` on creation and remain immutable on updates; `updatedAt` must equal `request.time` on both creation and updates.
4. `gold`, `trophies`, and `upgrades` levels are bounded non-negative numbers (`gold >= 0`, `trophies >= 0`, upgrade levels between `1` and `8`).
5. `ownedPartIds` is strictly bounded (`size() <= 60`), `claimedMissionIds` (`size() <= 30`), `exploredPlanetIds` (`size() <= 12`), and `gridLayout` is a map bounded to 99 cells (`keys().size() <= 99`).
6. Public `LeaderboardEntry` at `/leaderboard/{userId}` contains zero PII (no email/phone/address) and can only be written by the owner `request.auth.uid == userId`.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/user123`.
2. Authenticated user A reading `/users/userB` (cross-user access).
3. Anonymous auth user creating `/users/user123`.
4. User A creating `/users/userA` with `uid: "userB"` (identity spoofing).
5. User A creating `/users/userA` with extra shadow field `isAdmin: true`.
6. User A creating `/users/userA` with `displayName` exceeding 40 characters.
7. User A creating `/users/userA` with spoofed past `createdAt` timestamp instead of server `request.time`.
8. User A updating `/users/userA` attempting to mutate `createdAt` or `uid`.
9. User A updating `/users/userA` with negative `gold: -500`.
10. User A updating `/users/userA` with `ownedPartIds` > 60 items (array bloat).
11. User A writing `/leaderboard/userB` (spoofing another player's score).
12. User A writing `/leaderboard/userA` with extra PII field `email: "a@b.com"`.
