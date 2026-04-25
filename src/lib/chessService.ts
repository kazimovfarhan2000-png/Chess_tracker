import { 
  collection, 
  doc, 
  addDoc, 
  setDoc,
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp, 
  Timestamp,
  increment,
  runTransaction
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Student, LessonPass, ActivityLog, PassType, PassStatus } from '../types';

const COLLECTIONS = {
  STUDENTS: 'students',
  PASSES: 'passes',
  LOGS: 'logs',
  SETTINGS: 'settings'
};

export const chessService = {
  // Students
  async addStudent(student: Omit<Student, 'id' | 'createdAt'>) {
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.STUDENTS), {
        ...student,
        createdAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.STUDENTS);
    }
  },

  async getStudents() {
    try {
      const q = query(collection(db, COLLECTIONS.STUDENTS), orderBy('name', 'asc'));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Student));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.STUDENTS);
    }
  },

  async getStudentByEmail(email: string) {
    try {
      const q = query(collection(db, COLLECTIONS.STUDENTS), where('parentEmail', '==', email));
      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;
      return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Student;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.STUDENTS);
    }
  },

  // Passes
  async addPass(pass: Omit<LessonPass, 'id'>) {
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.PASSES), {
        ...pass,
        startDate: Timestamp.fromDate(pass.startDate),
        expiryDate: Timestamp.fromDate(pass.expiryDate)
      });
      
      // Log the purchase
      await this.addLog({
        studentId: pass.studentId,
        parentEmail: pass.parentEmail,
        passId: docRef.id,
        actionType: 'buy',
        hoursChanged: pass.totalHours,
        daysAdded: 30, // Default for 30 days
        timestamp: new Date(),
        note: `Purchased ${pass.type} pass`,
        performedBy: 'coach'
      });

      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.PASSES);
    }
  },

  async getPassesForStudent(studentId: string) {
    try {
      const q = query(
        collection(db, COLLECTIONS.PASSES), 
        where('studentId', '==', studentId),
        orderBy('startDate', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(d => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          startDate: (data.startDate as Timestamp).toDate(),
          expiryDate: (data.expiryDate as Timestamp).toDate(),
        } as LessonPass;
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.PASSES);
    }
  },

  async spendHour(passId: string, studentId: string, parentEmail: string) {
    try {
      await runTransaction(db, async (transaction) => {
        const passDoc = await transaction.get(doc(db, COLLECTIONS.PASSES, passId));
        if (!passDoc.exists()) throw new Error("Pass does not exist");
        
        const data = passDoc.data() as LessonPass;
        if (data.remainingHours <= 0) throw new Error("No hours remaining");
        if (data.status === 'expired') throw new Error("Pass has expired");

        transaction.update(doc(db, COLLECTIONS.PASSES, passId), {
          remainingHours: increment(-1)
        });

        const logRef = doc(collection(db, COLLECTIONS.LOGS));
        transaction.set(logRef, {
          studentId,
          parentEmail,
          passId,
          actionType: 'spend',
          hoursChanged: -1,
          daysAdded: 0,
          timestamp: serverTimestamp(),
          note: 'Spent 1 hour for lesson',
          performedBy: 'coach'
        });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, COLLECTIONS.PASSES);
    }
  },

  async extendPass(passId: string, studentId: string, parentEmail: string) {
    try {
      await runTransaction(db, async (transaction) => {
        const passDoc = await transaction.get(doc(db, COLLECTIONS.PASSES, passId));
        if (!passDoc.exists()) throw new Error("Pass does not exist");
        
        const data = passDoc.data();
        const currentExpiry = (data.expiryDate as Timestamp).toDate();
        const newExpiry = new Date(currentExpiry);
        newExpiry.setDate(newExpiry.getDate() + 7);

        transaction.update(doc(db, COLLECTIONS.PASSES, passId), {
          expiryDate: Timestamp.fromDate(newExpiry)
        });

        const logRef = doc(collection(db, COLLECTIONS.LOGS));
        transaction.set(logRef, {
          studentId,
          parentEmail,
          passId,
          actionType: 'cancel_club',
          hoursChanged: 0,
          daysAdded: 7,
          timestamp: serverTimestamp(),
          note: 'Cancelled by club (+7 days)',
          performedBy: 'coach'
        });
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, COLLECTIONS.PASSES);
    }
  },

  // Logs
  async addLog(log: Omit<ActivityLog, 'id' | 'timestamp'>) {
    try {
      await addDoc(collection(db, COLLECTIONS.LOGS), {
        ...log,
        timestamp: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.LOGS);
    }
  },

  async getLogsForStudent(studentId: string) {
    try {
      const q = query(
        collection(db, COLLECTIONS.LOGS),
        where('studentId', '==', studentId),
        orderBy('timestamp', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(d => ({
        id: d.id,
        ...d.data(),
        timestamp: (d.data().timestamp as Timestamp).toDate()
      } as ActivityLog));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.LOGS);
    }
  },

  // Settings
  async getSettings() {
    try {
      const docRef = doc(db, COLLECTIONS.SETTINGS, 'global');
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) return snapshot.data() as AppSettings;
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.SETTINGS);
    }
  },

  async updateSettings(settings: Partial<AppSettings>) {
    try {
      const docRef = doc(db, COLLECTIONS.SETTINGS, 'global');
      await setDoc(docRef, settings, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, COLLECTIONS.SETTINGS);
    }
  }
};
