'use client';

import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  getDoc,
  orderBy,
  serverTimestamp,
  Firestore,
  GeoPoint,
} from 'firebase/firestore';
import type { MountainRoute, User, HikeSession, RouteReview, Feedback } from './definitions';
import { slugify } from './utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// --- Feedback Actions ---
export function addFeedback(db: Firestore, feedback: Omit<Feedback, 'id' | 'createdAt'>): void {
  const feedbackCol = collection(db, 'feedback');
  const newFeedback = { ...feedback, createdAt: serverTimestamp() };
  addDoc(feedbackCol, newFeedback).catch(error => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: feedbackCol.path,
        operation: 'create',
        requestResourceData: newFeedback
    }));
    // We don't re-throw here because this is a fire-and-forget operation from UI.
  });
}

export async function getFeedback(db: Firestore): Promise<Feedback[]> {
    const feedbackCol = collection(db, 'feedback');
    const feedbackSnapshot = await getDocs(query(feedbackCol, orderBy('createdAt', 'desc')));
    const feedbackList = feedbackSnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
        return {
            id: doc.id,
            ...data,
            createdAt,
        } as Feedback;
    });
    return feedbackList;
}

// --- Review Actions ---
export async function getReviews(db: Firestore): Promise<RouteReview[]> {
    const reviewsCol = collection(db, 'reviews');
    const reviewSnapshot = await getDocs(query(reviewsCol, orderBy('createdAt', 'desc')));
    const reviewList = reviewSnapshot.docs.map(doc => {
        const data = doc.data();
        const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
        return {
            id: doc.id,
            ...data,
            createdAt,
        } as RouteReview;
    });
    return reviewList;
}

export async function getReviewsForRoute(db: Firestore, routeSlug: string): Promise<RouteReview[]> {
  const reviewsQuery = query(
    collection(db, 'reviews'),
    where('routeSlug', '==', routeSlug)
  );

  const snapshot = await getDocs(reviewsQuery);
  const reviews = snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
    } as RouteReview;
  });

  reviews.sort((a, b) => (b.createdAt as Date).getTime() - (a.createdAt as Date).getTime());

  return reviews;
}


// --- Mountain Route Actions ---

export async function fetchMountainRoutes(db: Firestore): Promise<MountainRoute[]> {
  const routesCol = collection(db, 'mountainRoutes');
  const routeSnapshot = await getDocs(query(routesCol, orderBy('name', 'asc')));
  const routeList = routeSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MountainRoute));
  return routeList;
}

export async function getMountainRouteBySlug(db: Firestore, slug: string): Promise<MountainRoute | null> {
    const q = query(collection(db, "mountainRoutes"), where("slug", "==", slug));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
        return null;
    }
    const routeDoc = querySnapshot.docs[0];
    return { id: routeDoc.id, ...routeDoc.data() } as MountainRoute;
}


export function createOrUpdateMountainRoute(db: Firestore, route: Partial<Omit<MountainRoute, 'id' | 'slug'>>, id?: string): Promise<void | DocumentReference> {
  const routeSlug = slugify(route.name!);
  const routeData: Partial<MountainRoute> = { 
      ...route, 
      slug: routeSlug,
  };
  
  Object.keys(routeData).forEach(key => {
      const itemKey = key as keyof typeof routeData;
      if (routeData[itemKey] === '' || routeData[itemKey] === undefined || routeData[itemKey] === null) {
          delete routeData[itemKey];
      }
  });


  if (id) {
    const routeDoc = doc(db, 'mountainRoutes', id);
    return updateDoc(routeDoc, routeData).catch(error => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: routeDoc.path,
            operation: 'update',
            requestResourceData: routeData
        }))
        throw error;
    });
  } else {
    const routesCol = collection(db, 'mountainRoutes');
    return addDoc(routesCol, routeData).catch(error => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: routesCol.path,
            operation: 'create',
            requestResourceData: routeData
        }))
        throw error;
    });
  }
}

export function deleteMountainRoute(db: Firestore, id: string): Promise<void> {
  const routeDoc = doc(db, 'mountainRoutes', id);
  return deleteDoc(routeDoc).catch(error => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: routeDoc.path,
        operation: 'delete'
    }));
    throw error;
  });
}

// --- User Actions ---
const generateRandomString = (length: number) => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

export async function createUser(db: Firestore, userData: Partial<Omit<User, 'id' | 'login' | 'password'>>): Promise<{ login: string; pass: string }> {
  if (!userData.name || !userData.surname || !userData.email) {
    throw new Error('Ad, Soyad və Email məcburi sahələrdir.');
  }
  
  const usersCol = collection(db, 'users');
  
  const emailQuery = query(usersCol, where("email", "==", userData.email));
  const emailQuerySnapshot = await getDocs(emailQuery);
  if (!emailQuerySnapshot.empty) {
    throw new Error("Bu email ilə artıq bir hesab mövcuddur.");
  }

  const login = `${userData.name.toLowerCase()}${new Date().getTime().toString().slice(-4)}`;
  const pass = generateRandomString(8);

  const newUser: Omit<User, 'id'> = {
    name: userData.name,
    surname: userData.surname,
    email: userData.email,
    login,
    password: pass, 
    profileComplete: false,
    ...userData,
  };
  
   const finalUserData = Object.fromEntries(
        Object.entries(newUser).filter(([_, v]) => v !== '' && v !== undefined && v !== null)
    );

  try {
    await addDoc(usersCol, {...finalUserData, profileComplete: false});
    return { login, pass };
  } catch(error) {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: usersCol.path,
        operation: 'create',
        requestResourceData: finalUserData,
    }));
    throw error;
  };
}

export async function getUserByLogin(db: Firestore, login: string): Promise<User | null> {
    const usersCol = collection(db, 'users');
    const q = query(usersCol, where('login', '==', login));
    const querySnapshot = await getDocs(q);

    if (querySnapshot.empty) {
        return null;
    }

    const userDoc = querySnapshot.docs[0];
    return { id: userDoc.id, ...userDoc.data() } as User;
}

export async function updateUser(db: Firestore, userId: string, data: Partial<User>): Promise<User> {
    const userDocRef = doc(db, 'users', userId);
    
    const updateData = Object.fromEntries(
        Object.entries(data).filter(([_, v]) => v !== '' && v !== undefined && v !== null)
    );

    try {
        await updateDoc(userDocRef, { ...updateData, profileComplete: true });
        const updatedDoc = await getDoc(userDocRef);
        if (!updatedDoc.exists()) {
            throw new Error("User not found after update.");
        }
        return { id: updatedDoc.id, ...updatedDoc.data() } as User;
    } catch (error) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'update',
            requestResourceData: { ...updateData, profileComplete: true },
        }));
        throw error;
    }
}


// --- Hike Session Actions ---
export async function createHikeSession(db: Firestore, userId: string, routeSlug: string, coords: { latitude: number; longitude: number } | null): Promise<string> {
    const hikeCol = collection(db, 'hikeSessions');
    
    const newSessionData: any = {
        userId,
        routeSlug,
        startTime: serverTimestamp(),
        location: coords ? new GeoPoint(coords.latitude, coords.longitude) : null,
    };

    try {
        const docRef = await addDoc(hikeCol, newSessionData);
        return docRef.id;
    } catch (error) {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: hikeCol.path,
            operation: 'create',
            requestResourceData: newSessionData,
        }));
        throw error;
    }
}

export function updateHikeLocation(db: Firestore, hikeId: string, coords: { latitude: number; longitude: number }): void {
    const hikeDoc = doc(db, 'hikeSessions', hikeId);
    updateDoc(hikeDoc, {
        location: new GeoPoint(coords.latitude, coords.longitude)
    }).catch (error => {
         errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: hikeDoc.path,
            operation: 'update',
            requestResourceData: { location: { latitude: coords.latitude, longitude: coords.longitude } },
        }));
    });
}

export function deleteHikeSession(db: Firestore, hikeId: string): Promise<void> {
  const hikeDocRef = doc(db, 'hikeSessions', hikeId);
  return deleteDoc(hikeDocRef).catch(error => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
      path: hikeDocRef.path,
      operation: 'delete',
    }));
    throw error;
  });
}

// --- Review Actions ---

export function addRouteReview(db: Firestore, review: Omit<RouteReview, 'id' | 'createdAt'>): Promise<void> {
    const reviewCol = collection(db, 'reviews');
    const newReview = { ...review, createdAt: serverTimestamp() };
    return addDoc(reviewCol, newReview).then(() => {}).catch(error => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: reviewCol.path,
            operation: 'create',
            requestResourceData: newReview
        }));
        throw error;
    });
}

export function deleteRouteReview(db: Firestore, reviewId: string): Promise<void> {
    const reviewDoc = doc(db, 'reviews', reviewId);
    return deleteDoc(reviewDoc).catch(error => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: reviewDoc.path,
            operation: 'delete'
        }));
        throw error;
    });
}
