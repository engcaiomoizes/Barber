import { auth } from '@/lib/firebase';
import {
  DocumentData,
  DocumentSnapshot,
  doc,
  getFirestore,
  onSnapshot,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';

type UserProfile = {
  uid: string;
  nome: string;
  email: string;
  telefone: string;
  pontos_fidelidade: number;
  photoURL?: string;
};

type UseUserProfileResult = {
  userProfile: UserProfile | null;
  loading: boolean;
};

const db = getFirestore();

export function useUserProfile(): UseUserProfileResult {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setUserProfile(null);
      setLoading(false);
      return;
    }

    const userDocRef = doc(db, 'users', currentUser.uid);

    const unsubscribe = onSnapshot(
      userDocRef,
      (snapshot: DocumentSnapshot<DocumentData>) => {
        if (!snapshot.exists()) {
          setUserProfile(null);
        } else {
          const data = snapshot.data() as Partial<UserProfile>;
          setUserProfile({
            uid: data.uid ?? '',
            nome: data.nome ?? '',
            email: data.email ?? '',
            telefone: data.telefone ?? '',
            pontos_fidelidade: data.pontos_fidelidade ?? 0,
            photoURL: data.photoURL ?? '',
          });
        }
        setLoading(false);
      },
      (error) => {
        console.log('Erro ao buscar perfil do usuário', error);
        setUserProfile(null);
        setLoading(false);
      },
    );

    return () => {
      unsubscribe();
    };
  }, []);

  return { userProfile, loading };
}

