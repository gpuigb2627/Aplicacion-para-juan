import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { CoverTheme, Playlist, PlaylistDecadeTag, PlaylistGenreTag } from './types/music';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  await ensureUserProfile(result.user);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(user: User): Promise<void> {
  const safeName = (user.displayName || 'Oyente Onda').trim().slice(0, 80) || 'Oyente Onda';
  const path = `users/${user.uid}`;
  try {
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        displayName: safeName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: false },
    ).catch(async () => {
      // If doc already exists, update displayName & updatedAt strictly matching allowed update keys
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: safeName,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserLibrary(uid: string): Promise<{
  likedIds: string[];
  dislikedIds: string[];
  playlists: Playlist[];
}> {
  const likedIds: string[] = [];
  const dislikedIds: string[] = [];
  const playlists: Playlist[] = [];

  try {
    const likedSnap = await getDocs(
      query(collection(db, 'likedSongs'), where('ownerId', '==', uid), limit(100)),
    );
    likedSnap.forEach((docSnap) => {
      const data = docSnap.data();
      if (typeof data.songId === 'string') {
        likedIds.push(data.songId);
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'likedSongs');
  }

  try {
    const dislikedSnap = await getDocs(
      query(collection(db, 'dislikedSongs'), where('ownerId', '==', uid), limit(100)),
    );
    dislikedSnap.forEach((docSnap) => {
      const data = docSnap.data();
      if (typeof data.songId === 'string') {
        dislikedIds.push(data.songId);
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'dislikedSongs');
  }

  try {
    const playlistSnap = await getDocs(
      query(collection(db, 'playlists'), where('ownerId', '==', uid), limit(50)),
    );
    playlistSnap.forEach((docSnap) => {
      const data = docSnap.data();
      playlists.push({
        id: docSnap.id,
        ownerId: String(data.ownerId ?? uid),
        name: String(data.name ?? 'Sin título'),
        description: String(data.description ?? ''),
        genreTag: (data.genreTag as PlaylistGenreTag) || 'Mix',
        decadeTag: (data.decadeTag as PlaylistDecadeTag) || 'Todas',
        coverTheme: (data.coverTheme as CoverTheme) || 'emerald',
        trackIds: Array.isArray(data.trackIds)
          ? data.trackIds.filter((id): id is string => typeof id === 'string').slice(0, 100)
          : [],
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'playlists');
  }

  return { likedIds, dislikedIds, playlists };
}

export async function saveLikedSong(uid: string, songId: string): Promise<void> {
  const docId = `${uid}_${songId}`;
  const path = `likedSongs/${docId}`;
  try {
    await setDoc(doc(db, 'likedSongs', docId), {
      ownerId: uid,
      songId,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeLikedSong(uid: string, songId: string): Promise<void> {
  const docId = `${uid}_${songId}`;
  const path = `likedSongs/${docId}`;
  try {
    await deleteDoc(doc(db, 'likedSongs', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveDislikedSong(uid: string, songId: string): Promise<void> {
  const docId = `${uid}_${songId}`;
  const path = `dislikedSongs/${docId}`;
  try {
    await setDoc(doc(db, 'dislikedSongs', docId), {
      ownerId: uid,
      songId,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeDislikedSong(uid: string, songId: string): Promise<void> {
  const docId = `${uid}_${songId}`;
  const path = `dislikedSongs/${docId}`;
  try {
    await deleteDoc(doc(db, 'dislikedSongs', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createFirestorePlaylist(
  uid: string,
  playlist: Omit<Playlist, 'ownerId' | 'createdAt' | 'updatedAt'>,
): Promise<void> {
  const path = `playlists/${playlist.id}`;
  try {
    await setDoc(doc(db, 'playlists', playlist.id), {
      ownerId: uid,
      name: playlist.name.trim().slice(0, 60),
      description: playlist.description.trim().slice(0, 200),
      genreTag: playlist.genreTag,
      decadeTag: playlist.decadeTag,
      coverTheme: playlist.coverTheme,
      trackIds: playlist.trackIds.slice(0, 100),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirestorePlaylistMeta(
  playlistId: string,
  meta: Pick<Playlist, 'name' | 'description' | 'genreTag' | 'decadeTag' | 'coverTheme'>,
): Promise<void> {
  const path = `playlists/${playlistId}`;
  try {
    await updateDoc(doc(db, 'playlists', playlistId), {
      name: meta.name.trim().slice(0, 60),
      description: meta.description.trim().slice(0, 200),
      genreTag: meta.genreTag,
      decadeTag: meta.decadeTag,
      coverTheme: meta.coverTheme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateFirestorePlaylistTracks(
  playlistId: string,
  trackIds: string[],
): Promise<void> {
  const path = `playlists/${playlistId}`;
  try {
    await updateDoc(doc(db, 'playlists', playlistId), {
      trackIds: trackIds.slice(0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirestorePlaylist(playlistId: string): Promise<void> {
  const path = `playlists/${playlistId}`;
  try {
    await deleteDoc(doc(db, 'playlists', playlistId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
