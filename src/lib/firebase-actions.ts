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
} from 'firebase/firestore';
import type { MountainRoute, Reservation, Feedback } from './definitions';
import { slugify } from './utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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


export async function createOrUpdateMountainRoute(db: Firestore, route: Partial<Omit<MountainRoute, 'id' | 'slug'>>, id?: string): Promise<void> {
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
    await updateDoc(routeDoc, routeData).catch(error => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: routeDoc.path,
            operation: 'update',
            requestResourceData: routeData
        }))
        throw error;
    });
  } else {
    const routesCol = collection(db, 'mountainRoutes');
    await addDoc(routesCol, routeData).catch(error => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path: routesCol.path,
            operation: 'create',
            requestResourceData: routeData
        }))
        throw error;
    });
  }
}

export async function deleteMountainRoute(db: Firestore, id: string): Promise<void> {
  const routeDoc = doc(db, 'mountainRoutes', id);
  await deleteDoc(routeDoc).catch(error => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: routeDoc.path,
        operation: 'delete'
    }))
  });
}

// --- Reservation Actions (Kept for now, might be repurposed or removed) ---

export async function addReservation(db: Firestore, reservation: Omit<Reservation, 'id' | 'createdAt'>): Promise<void> {
  const reservationsCol = collection(db, 'reservations');
  addDoc(reservationsCol, {
    ...reservation,
    createdAt: serverTimestamp()
  }).then(docRef => {
    console.log("Reservation added with ID: ", docRef.id);
  }).catch(error => {
    console.error("Error adding reservation: ", error);
    errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: reservationsCol.path,
        operation: 'create',
        requestResourceData: reservation
    }))
  });
}

export async function getReservations(db: Firestore): Promise<Reservation[]> {
    const reservationsCol = collection(db, 'reservations');
    const q = query(reservationsCol, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
      } as Reservation;
    });
}

// --- Feedback Actions ---

export async function addFeedback(db: Firestore, feedback: Omit<Feedback, 'id' | 'createdAt'>): Promise<void> {
  const feedbackCol = collection(db, 'feedback');
  addDoc(feedbackCol, {
    ...feedback,
    createdAt: serverTimestamp()
  }).then(docRef => {
    console.log("Feedback added with ID: ", docRef.id);
  }).catch(error => {
    console.error("Error adding feedback: ", error);
    errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: feedbackCol.path,
        operation: 'create',
        requestResourceData: feedback
    }))
  });
}

export async function getFeedback(db: Firestore): Promise<Feedback[]> {
    const feedbackCol = collection(db, 'feedback');
    const q = query(feedbackCol, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null,
      } as Feedback;
    });
}
