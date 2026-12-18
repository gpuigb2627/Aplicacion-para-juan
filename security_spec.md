# Security Specification & Payload-First TDD

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the authenticated user whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. A `LikedSong` document at `/likedSongs/{likeId}` must have `ownerId == request.auth.uid`, valid `songId`, server `createdAt == request.time`, and `likeId` matching `^[a-zA-Z0-9_\\-]+$`.
3. A `DislikedSong` document at `/dislikedSongs/{dislikeId}` must have `ownerId == request.auth.uid`, valid `songId`, and server `createdAt == request.time`.
4. A `Playlist` document at `/playlists/{playlistId}` must belong to `ownerId == request.auth.uid`, enforce `name` (1..60 chars), `description` (0..200 chars), allowlisted `genreTag`, `decadeTag`, `coverTheme`, bounded `trackIds` (`size() <= 100`), immutable `ownerId` and `createdAt`, and server `updatedAt == request.time`.
5. `allow list` queries on `/likedSongs`, `/dislikedSongs`, and `/playlists` explicitly evaluate `resource.data.ownerId == request.auth.uid`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Read `/playlists/p1` with `auth == null`.
2. **Unverified Email Write**: Create `/playlists/p1` with `email_verified == false`.
3. **Identity Spoofing (LikedSong)**: Create `/likedSongs/u2_s1` with `ownerId: "user_2"` while signed in as `"user_1"`.
4. **Shadow Field Injection (Playlist)**: Create `/playlists/p1` containing an extra ghost field `{ isAdmin: true }`.
5. **ID Poisoning**: Create `/playlists/bad$id*with!junk` (fails `isValidId`).
6. **Oversized String Exhaustion**: Create `/playlists/p1` with a 500-character `name` (> 60 limit).
7. **Invalid Enum Tag**: Create `/playlists/p1` with `genreTag: "InvalidGenre"`.
8. **Forged Timestamp on Create**: Create `/likedSongs/u1_s1` with a client-supplied past timestamp instead of `request.time`.
9. **Immutable Owner Tampering on Update**: Update `/playlists/p1` changing `ownerId` from `"user_1"` to `"user_2"`.
10. **Immutable CreatedAt Tampering on Update**: Update `/playlists/p1` modifying `createdAt`.
11. **Array Type Poisoning**: Update `/playlists/p1` with `trackIds: [12345]`.
12. **Cross-User Query Scraping**: List `/playlists` without `where("ownerId", "==", uid)` or reading another user's document.
