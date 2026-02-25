import { db } from "@/lib/firebase";
import { collection, documentId, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";

type Appointment = {
    id: string;
    userId: string;
    userName: string;
    professionalId: string;
    professionalName: string;
    serviceId: string;
    serviceName: string;
    date: string;
    hour: string;
    price: number;
    status: "scheduled" | "completed" | "canceled" | "pending" | "no_show" | "expired";
};

export function useAppointments(userId?: string, professionalId?: string, status?: string, id?: string) {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const appointmentsRef = collection(db, "appointments");

        let constraints = [];

        if (userId) {
            constraints.push(where("userId", "==", userId));
        }

        if (professionalId) {
            constraints.push(where("professionalId", "==", professionalId));
        }

        if (status) {
            constraints.push(where("status", "==", status));
        }

        if (id) {
            constraints.push(where(documentId(), "==", id));
        }

        // if (constraints.length === 0 && !auth.currentUser) {
        //     setAppointments([]);
        //     setLoading(false);
        //     return;
        // }

        const q = query(
            appointmentsRef,
            ...constraints,
            orderBy("date", "asc"),
            orderBy("hour", "asc"),
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const list = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Appointment[];

            setAppointments(list);
            setLoading(false);
        }, (error) => {
            console.error("Erro ao buscar agendamentos:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userId, professionalId]);

    return { appointments, loading };
}