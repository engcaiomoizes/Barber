import {
    collection,
    getFirestore,
    limit,
    onSnapshot,
    orderBy,
    query
} from 'firebase/firestore';
import { useEffect, useState } from 'react';

type User = {
  uid: string;
  nome: string;
  email: string;
  telefone: string;
  pontos_fidelidade: number;
  photoURL?: string;
};

type UseUserResult = {
  users: User[];
  loading: boolean;
};

const db = getFirestore();

export function useUsers(limitCount?: number): UseUserResult {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let usersRef = collection(db, "users");

        let q;

        if (limitCount) {
            q = query(usersRef, limit(limitCount), orderBy("nome", "asc"));
        } else {
            q = query(usersRef, orderBy("nome", "asc"));
        }

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs.map((doc) => ({
                // uid: doc.id,
                ...doc.data(),
            })) as User[];

            setUsers(list);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [limitCount]);

    return { users, loading };
}