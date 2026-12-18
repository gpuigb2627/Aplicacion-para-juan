/**
 * Payload-First Security Test Specification ("Dirty Dozen" Adversary Vectors)
 * Documents and validates the 12 adversarial payloads rejected by firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  expectedResult: 'PERMISSION_DENIED';
  guardReason: string;
  payload: Record<string, unknown>;
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read/Write',
    collection: 'playlists',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'isSignedIn() requires request.auth != null',
    payload: { auth: null, path: '/playlists/p1' },
  },
  {
    id: 2,
    name: 'Unverified Email Write',
    collection: 'playlists',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'isVerifiedUser() requires request.auth.token.email_verified == true',
    payload: { auth: { uid: 'u1', token: { email_verified: false } } },
  },
  {
    id: 3,
    name: 'Identity Spoofing on LikedSong',
    collection: 'likedSongs',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'isValidReactionSong enforces data.ownerId == request.auth.uid',
    payload: { ownerId: 'user_2', songId: 'track_80s_1' },
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Playlist',
    collection: 'playlists',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'isValidPlaylist enforces keys().hasOnly([...])',
    payload: { ownerId: 'user_1', name: 'Mix', isAdmin: true },
  },
  {
    id: 5,
    name: 'Document ID Poisoning',
    collection: 'playlists',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'isValidId enforces ^[a-zA-Z0-9_\\-]+$ and <= 128 chars',
    payload: { docId: 'bad$id*with!junk' },
  },
  {
    id: 6,
    name: 'Oversized Playlist Name Exhaustion',
    collection: 'playlists',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'data.name.size() <= 60',
    payload: { name: 'A'.repeat(500) },
  },
  {
    id: 7,
    name: 'Invalid Genre Tag Enum',
    collection: 'playlists',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'data.genreTag in allowlisted genres',
    payload: { genreTag: 'UnauthorizedGenre' },
  },
  {
    id: 8,
    name: 'Forged Timestamp on Create',
    collection: 'likedSongs',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'incoming().createdAt == request.time',
    payload: { createdAt: '1999-01-01T00:00:00Z' },
  },
  {
    id: 9,
    name: 'Immutable Owner Tampering on Update',
    collection: 'playlists',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'incoming().ownerId == existing().ownerId and affectedKeys().hasOnly(...)',
    payload: { ownerId: 'attacker_uid' },
  },
  {
    id: 10,
    name: 'Immutable CreatedAt Tampering on Update',
    collection: 'playlists',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'incoming().createdAt == existing().createdAt',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
  },
  {
    id: 11,
    name: 'Array Element Type Poisoning',
    collection: 'playlists',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'data.trackIds[0] is string',
    payload: { trackIds: [12345] },
  },
  {
    id: 12,
    name: 'Cross-User Query Scraping',
    collection: 'playlists',
    expectedResult: 'PERMISSION_DENIED',
    guardReason: 'allow list: if isSignedIn() && existing().ownerId == request.auth.uid',
    payload: { queryWithoutOwnerFilter: true },
  },
];
