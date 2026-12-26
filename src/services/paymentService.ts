import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { readLocal, watchLocal, writeLocal } from "../lib/localStore";
import { Listener, NewPayment, NewPaymentGroup, Payment, PaymentGroup } from "../types/finance";

const localKey = {
  groups: "trip-finance-groups",
  payments: "trip-finance-payments",
};

export const subscribeGroups = (userId: string, listener: Listener<PaymentGroup>) => {
  if (!db) return watchLocal<PaymentGroup>(localKey.groups, listener);

  const groupsQuery = query(collection(db, "newtrip"), where("userId", "==", userId));
  return onSnapshot(groupsQuery, (snapshot) => {
    const items = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as PaymentGroup);
    items.sort((a, b) => {
      const tA = (a.createdAt as any)?.seconds || 0;
      const tB = (b.createdAt as any)?.seconds || 0;
      return tB - tA;
    });
    listener(items);
  });
};

export const subscribePayments = (userId: string, listener: Listener<Payment>) => {
  if (!db) return watchLocal<Payment>(localKey.payments, listener);

  const groupsQuery = query(collection(db, "payments"), where("userId", "==", userId));
  return onSnapshot(groupsQuery, (snapshot) => {
    const items = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as Payment);
    items.sort((a, b) => {
      const tA = (a.createdAt as any)?.seconds || 0;
      const tB = (b.createdAt as any)?.seconds || 0;
      return tB - tA;
    });
    listener(items);
  });
};

export const createGroup = async (group: NewPaymentGroup) => {
  if (!db) {
    const groups = readLocal<PaymentGroup>(localKey.groups);
    const createdGroup = {
      ...group,
      status: group.status ?? "active",
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    writeLocal(localKey.groups, [createdGroup, ...groups]);
    return createdGroup;
  }

  const userId = auth?.currentUser?.uid || "";
  const groupRef = await addDoc(collection(db, "newtrip"), {
    ...group,
    status: group.status ?? "active",
    userId,
    createdAt: serverTimestamp(),
  });
  return { ...group, id: groupRef.id, userId };
};

export const createPayment = async (payment: NewPayment) => {
  if (!db) {
    const payments = readLocal<Payment>(localKey.payments);
    writeLocal(localKey.payments, [{ ...payment, id: crypto.randomUUID(), createdAt: Date.now() }, ...payments]);
    return;
  }

  const userId = auth?.currentUser?.uid || "";
  await addDoc(collection(db, "payments"), {
    ...payment,
    userId,
    createdAt: serverTimestamp(),
  });
};

export type PaymentUpdate = Omit<NewPayment, "groupId" | "userId">;

export const updatePayment = async (paymentId: string, updates: PaymentUpdate) => {
  if (!db) {
    writeLocal(
      localKey.payments,
      readLocal<Payment>(localKey.payments).map((payment) => {
        if (payment.id !== paymentId) return payment;
        const next: Payment = { ...payment, ...updates };
        if (!updates.checkIn) delete next.checkIn;
        if (!updates.checkOut) delete next.checkOut;
        return next;
      }),
    );
    return;
  }

  await updateDoc(doc(db, "payments", paymentId), {
    ...updates,
    checkIn: updates.checkIn ?? deleteField(),
    checkOut: updates.checkOut ?? deleteField(),
  });
};

export const removePayment = async (paymentId: string) => {
  if (!db) {
    writeLocal(
      localKey.payments,
      readLocal<Payment>(localKey.payments).filter((payment) => payment.id !== paymentId),
    );
    return;
  }

  await deleteDoc(doc(db, "payments", paymentId));
};

export const updateGroup = async (groupId: string, updates: Partial<NewPaymentGroup>) => {
  if (!db) {
    writeLocal(
      localKey.groups,
      readLocal<PaymentGroup>(localKey.groups).map((group) =>
        group.id === groupId ? { ...group, ...updates } : group,
      ),
    );
    return;
  }

  await updateDoc(doc(db, "newtrip", groupId), updates);
};

export const removeGroup = async (groupId: string) => {
  if (!db) {
    writeLocal(
      localKey.groups,
      readLocal<PaymentGroup>(localKey.groups).map((group) =>
        group.id === groupId ? { ...group, status: "deleted" } : group,
      ),
    );
    return;
  }

  await updateDoc(doc(db, "newtrip", groupId), { status: "deleted" });
};
