import {
    collection,
    addDoc,
    query,
    orderBy,
    limit,
    getDocs,
    serverTimestamp,
    type Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import type { BloodMarker, AnalysisResponse } from '../data/markers';

export interface SavedReport {
    id: string;
    markers: BloodMarker[];
    analysis: AnalysisResponse;
    createdAt: Date;
}

export const saveReport = async (
    uid: string,
    markers: BloodMarker[],
    analysis: AnalysisResponse
): Promise<string> => {
    const reportsRef = collection(db, 'users', uid, 'reports');
    const docRef = await addDoc(reportsRef, {
        markers,
        analysis,
        createdAt: serverTimestamp(),
    });
    return docRef.id;
};

export const loadReports = async (uid: string, maxReports = 20): Promise<SavedReport[]> => {
    const reportsRef = collection(db, 'users', uid, 'reports');
    const q = query(reportsRef, orderBy('createdAt', 'desc'), limit(maxReports));
    const snapshot = await getDocs(q);

    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            markers: data.markers || [],
            analysis: data.analysis || { results: [], summary: '' },
            createdAt: (data.createdAt as Timestamp)?.toDate() || new Date(),
        };
    });
};
