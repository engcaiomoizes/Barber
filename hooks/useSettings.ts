import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";

type OpeningHour = {
    open: string;
    close: string;
    active: boolean;
};

type BusinessSettings = {
    name: string;
    address: string;
    phone: string;
    email?: string;
    photoURL?: string;
    openingHours: {
        [key: string]: OpeningHour;
    };
    instagram?: string;
    facebook?: string;
};

export function useSettings() {
    const [settings, setSettings] = useState<BusinessSettings | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Referência para o documento único de configurações
        const docRef = doc(db, "settings", "barbearia");

        const unsubscribe = onSnapshot(docRef, (snapshot) => {
            if (snapshot.exists()) {
                setSettings(snapshot.data() as BusinessSettings);
            } else {
                console.warn("Documento de configuração não encontrado!");
                setSettings(null);
            }
            setLoading(false);
        }, (error) => {
            console.error("Erro ao buscar configurações:", error);
            setLoading(false);
        });

        // Limpa o listener ao desmontar o componente
        return () => unsubscribe();
    }, []);

    return { settings, loading };
}