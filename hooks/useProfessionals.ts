import { db } from "@/lib/firebase";
import { collection, documentId, getDocs, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";

type Professional = {
    id: string;
    name: string;
    specialty: string;
    rating: string;
    isAvailable?: boolean;
    isSpecial?: boolean;
    photoURL?: string;
    phone?: string;
    email?: string;
    servicesIds?: string[];
    work_schedule?: {
        [key: string]: string[];
    };
    createdAt?: Date;
    updatedAt?: Date;
};

type TimeSlot = {
    hour: string;
    isAvailable: boolean;
};

type UseProfessionalsResult = {
    professionals: Professional[];
    loading: boolean;
    getAvailability: (professionalId: string, dateString: string, dayOfWeek: number) => Promise<TimeSlot[]>;
};

export function useProfessionals(id?: string): UseProfessionalsResult {
    const [professionals, setProfessionals] = useState<Professional[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let professionalsRef = collection(db, "professionals");

        let q = query(professionalsRef, orderBy("name", "asc"));

        if (id) {
            q = query(q, where(documentId(), "==", id));
        }

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            })) as Professional[];

            setProfessionals(list);
            setLoading(false);
        });
        return () => unsubscribe();
    }, [id]);

    // Função para buscar horários disponíveis
    const getAvailability = async (professionalId: string, dateString: string, dayOfWeek: number): Promise<TimeSlot[]> => {
        try {
            // 1. Encontra o profissional no estado local para pegar o work_schedule
            const prof = professionals.find(p => p.id === professionalId);
            if (!prof || !prof.work_schedule) return [];

            // 2. Pega a lista completa de horários do profissional para aquele dia
            const daysMap = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
            const dayName = daysMap[dayOfWeek];
            const allWorkHours = prof.work_schedule[dayName] || [];

            // 3. Busca no banco apenas os horários que JÁ ESTÃO ocupados
            const q = query(
                collection(db, "appointments"),
                where("professionalId", "==", professionalId),
                where("date", "==", dateString),
                where("status", "==", "scheduled")
            );

            const snapshot = await getDocs(q);
            const bookedHours = snapshot.docs.map(doc => doc.data().hour);

            // 4. Mapeia TODOS os horário, definindo a disponibilidade
            const slots: TimeSlot[] = allWorkHours.map(hour => ({
                hour,
                isAvailable: !bookedHours.includes(hour)
            }));

            return slots;
        } catch (err) {
            console.error("Erro ao calcular disponibilidade:", err);
            return [];
        }
    };

    return { professionals, loading, getAvailability };
}
