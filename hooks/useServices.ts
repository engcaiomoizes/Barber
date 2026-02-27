import { db } from "@/lib/firebase";
import { collection, documentId, limit, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";

type Service = {
    id: string;
    name: string;
    duration: string;
    price: string;
    icon: string;
    active: boolean;
};

type UseServicesResult = {
    services: Service[];
    loading: boolean;
};

export function useServices(limitCount?: number, id?: string, active?: boolean): UseServicesResult {
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // 1. Começamos com a referência simples da coleção
        let servicesRef = collection(db, "services");

        // 2. Criamos a Query (é recomendável usar orderBy para o limit fazer sentido)
        let q = query(servicesRef, orderBy("name", "asc"));

        // 3. Se o componente passou um limite, aplicamos à Query
        if (limitCount) {
            q = query(q, limit(limitCount));
        }

        if (id) {
            q = query(q, where(documentId(), "==", id));
        }

        if (active) {
            q = query(q, where("active", "==", active));
        }

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as Service[];
            
            setServices(list);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [limitCount]); // Importante: se o limitCount mudar, o Firebase refaz a inscrição

    return { services, loading };
}