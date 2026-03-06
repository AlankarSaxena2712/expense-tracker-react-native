import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  getDocs,
  where,
  Timestamp,
  setDoc,
  getDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Transaction, Budget, User } from '../types';

// --- User Profile ---
export const createUserProfile = async (
  uid: string,
  data: { email: string; displayName: string }
): Promise<void> => {
  await setDoc(doc(db, 'users', uid), {
    ...data,
    currency: 'USD',
    createdAt: Timestamp.now(),
  });
};

export const getUserProfile = async (uid: string): Promise<User | null> => {
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid,
    email: data.email,
    displayName: data.displayName,
    currency: data.currency || 'USD',
    createdAt: data.createdAt?.toDate() || new Date(),
  };
};

export const updateUserProfile = async (
  uid: string,
  data: Partial<Pick<User, 'displayName' | 'currency'>>
): Promise<void> => {
  await setDoc(doc(db, 'users', uid), data, { merge: true });
};

// --- Transactions ---
const txnCollection = (uid: string) => collection(db, 'users', uid, 'transactions');

export const addTransaction = async (uid: string, txn: Omit<Transaction, 'id' | 'createdAt'>): Promise<string> => {
  const docRef = await addDoc(txnCollection(uid), {
    ...txn,
    date: Timestamp.fromDate(txn.date),
    createdAt: Timestamp.now(),
  });
  return docRef.id;
};

export const updateTransaction = async (
  uid: string,
  txnId: string,
  data: Partial<Omit<Transaction, 'id' | 'createdAt'>>
): Promise<void> => {
  const updateData: any = { ...data };
  if (data.date) {
    updateData.date = Timestamp.fromDate(data.date);
  }
  await updateDoc(doc(db, 'users', uid, 'transactions', txnId), updateData);
};

export const deleteTransaction = async (uid: string, txnId: string): Promise<void> => {
  await deleteDoc(doc(db, 'users', uid, 'transactions', txnId));
};

export const getTransactions = async (
  uid: string,
  monthKey?: string
): Promise<Transaction[]> => {
  let q;
  if (monthKey) {
    const [year, month] = monthKey.split('-').map(Number);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);
    q = query(
      txnCollection(uid),
      where('date', '>=', Timestamp.fromDate(startDate)),
      where('date', '<=', Timestamp.fromDate(endDate)),
      orderBy('date', 'desc')
    );
  } else {
    q = query(txnCollection(uid), orderBy('date', 'desc'));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      amount: data.amount,
      type: data.type,
      category: data.category,
      note: data.note || '',
      date: data.date?.toDate() || new Date(),
      createdAt: data.createdAt?.toDate() || new Date(),
    };
  });
};

// --- Budgets ---
const budgetCollection = (uid: string) => collection(db, 'users', uid, 'budgets');

export const setBudget = async (
  uid: string,
  budget: Omit<Budget, 'id' | 'spent'>
): Promise<string> => {
  // Check if budget already exists for category + month
  const q = query(
    budgetCollection(uid),
    where('category', '==', budget.category),
    where('month', '==', budget.month)
  );
  const snap = await getDocs(q);
  if (!snap.empty) {
    const existingDoc = snap.docs[0];
    await updateDoc(doc(db, 'users', uid, 'budgets', existingDoc.id), {
      limit: budget.limit,
    });
    return existingDoc.id;
  }
  const docRef = await addDoc(budgetCollection(uid), {
    ...budget,
    spent: 0,
  });
  return docRef.id;
};

export const getBudgets = async (uid: string, month: string): Promise<Budget[]> => {
  const q = query(budgetCollection(uid), where('month', '==', month));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  })) as Budget[];
};

export const deleteBudget = async (uid: string, budgetId: string): Promise<void> => {
  await deleteDoc(doc(db, 'users', uid, 'budgets', budgetId));
};
