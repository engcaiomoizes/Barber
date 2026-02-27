import { addDays, format } from "date-fns";

export function generateTimeSlots(open: string, close: string): string[] {
    const slots: string[] = [];

    const [openH, openM] = open.split(':').map(Number);
    const [closeH, closeM] = close.split(':').map(Number);

    let currentMinutes = openH * 60 + openM;
    const endMinutes = closeH * 60 + closeM;

    while (currentMinutes < endMinutes) {
        const h = Math.floor(currentMinutes / 60);
        const m = currentMinutes % 60;

        const formattedHour = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;

        slots.push(formattedHour);

        currentMinutes += 60;
    }

    return slots;
}

export const daysOrder = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo"];

export const daysLabel: Record<string, string> = {
    segunda: "Segunda-feira",
    terca: "Terça-feira",
    quarta: "Quarta-feira",
    quinta: "Quinta-feira",
    sexta: "Sexta-feira",
    sabado: "Sábado",
    domingo: "Domingo",
};

export function formatAppointmentDate(dateString: string) {
    const today = format(new Date(), "yyyy-MM-dd");
    const tomorrow = format(addDays(new Date(), 1), "yyyy-MM-dd");

    if (dateString === today) {
        return "Hoje";
    }

    if (dateString === tomorrow) {
        return "Amanhã";
    }

    const [year, month, day] = dateString.split('-').map(String);
    return `${day}/${month}/${year}`;
}

export function formatCurrency(value: number) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export const statusLabel: Record<string, string> = {
    scheduled: "Agendado",
    completed: "Concluído",
    canceled: "Cancelado",
    pending: "Pendente",
    no_show: "Não compareceu",
    expired: "Expirado",
};

// export function incrementDays(dateString: string, days: number): Date {
//     const [year, month, day] = dateString.split('-').map(Number);

//     const date = new Date(year, month - 1, day);

//     date.setDate(date.getDate() + days);

//     const newYear = date.getFullYear();
//     const newMonth = date.getMonth();
//     const newDay = date.getDate();

//     return new Date(newYear, newMonth, newDay);
// }