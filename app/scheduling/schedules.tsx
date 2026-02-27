import { ComboBox } from "@/components/ComboBox";
import { useAppointments } from "@/hooks/useAppointments";
import { formatAppointmentDate, formatCurrency, statusLabel } from "@/lib/utils";
import { BlurView } from "expo-blur";
import { useLocalSearchParams } from "expo-router";
import { CalendarDays } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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

const STATUS_OPTIONS = [
    { label: "Agendados", value: "scheduled" },
    { label: "Concluídos", value: "completed" },
    { label: "Cancelados", value: "canceled" },
];

const DATE_OPTIONS = [
    { label: "Próximos 15 dias", value: "weeks" },
    { label: "Hoje", value: "today" },
    { label: "Este mês", value: "month" },
];

export default function SchedulesScreen() {
    const { isAdmin, userId } = useLocalSearchParams<{
        isAdmin?: string;
        userId?: string;
    }>();

    const { appointments, loading } = useAppointments(userId);
    const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([]);

    const [filter, setFilter] = useState("scheduled");
    const [dateFilter, setDateFilter] = useState("weeks");
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment>();

    useEffect(() => {
        if (loading || !appointments) return;

        setFilteredAppointments(appointments.filter(a => a.status === filter));
    }, [appointments, loading]);

    const showDetails = (appointmentId: string) => {
        setSelectedAppointment(appointments.find(a => a.id === appointmentId));
        setIsModalVisible(true);
    };

    const handleCancel = async () => {
        //
    };

    const handleChangeFilter = (value: string) => {
        setFilter(value);
        // setFilteredAppointments(appointments.filter(a => a.status === value));

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        setFilteredAppointments(
            appointments.filter((a) => {
                const [year, month, day] = a.date.split('-').map(Number);
                const aDate = new Date(year, month - 1, day);

                if (a.status !== value) return false;

                switch (dateFilter) {
                    case "weeks":
                        const lastDay = new Date(today);
                        lastDay.setDate(today.getDate() + 15);
                        return aDate >= today && aDate <= lastDay;
                    case "today":
                        return aDate.getTime() === today.getTime();
                    case "month":
                        return aDate.getMonth() === today.getMonth() &&
                            aDate.getFullYear() === today.getFullYear();
                    default:
                        return true;
                }
            })
        );
    };

    const handleChangeDateFilter = (value: string) => {
        setDateFilter(value);

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        setFilteredAppointments(
            appointments.filter((a) => {
                const [year, month, day] = a.date.split('-').map(Number);
                const aDate = new Date(year, month - 1, day);

                if (a.status !== filter) return false;

                switch (value) {
                    case "weeks":
                        const lastDay = new Date(today);
                        lastDay.setDate(today.getDate() + 15);
                        return aDate >= today && aDate <= lastDay;
                    case "today":
                        return aDate.getTime() === today.getTime();
                    case "month":
                        return aDate.getMonth() === today.getMonth() &&
                            aDate.getFullYear() === today.getFullYear();
                    default:
                        return true;
                }
            })
        );
    };

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-zinc-50">
                <ActivityIndicator size="large" color="#d97706" />
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-zinc-50">
            <View className="flex-1">
                <View className="px-6 pt-4 pb-2">
                    <Text className="text-lg font-semibold text-zinc-900">
                        Histórico de Agendamentos
                    </Text>
                    <Text className="mt-1 text-xs text-zinc-500">
                        Abaixo estão todos os agendamentos realizados.
                    </Text>
                </View>

                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{
                        paddingHorizontal: 24,
                        paddingVertical: 16,
                        gap: 24,
                    }}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="flex-row gap-4">
                        <ComboBox
                            label="Filtrar por Status"
                            options={STATUS_OPTIONS}
                            selectedValue={filter}
                            onValueChange={(val) => handleChangeFilter(val)}
                        />
                        <ComboBox
                            label="Filtrar por Data"
                            options={DATE_OPTIONS}
                            selectedValue={dateFilter}
                            onValueChange={(val) => handleChangeDateFilter(val)}
                        />
                    </View>
                    {
                        filteredAppointments.length > 0 ?
                            filteredAppointments.map((appointment) => (
                                <View key={appointment.id} className="rounded-3xl bg-white p-4 shadow-sm border border-zinc-100 flex-row items-center justify-between">
                                    <View className="flex-row items-center gap-3">
                                        <View className="h-11 w-11 items-center justify-center rounded-2xl bg-amber-50">
                                            <CalendarDays size={22} color="#d97706" />
                                        </View>
                                        <View>
                                            <Text className="text-xs text-zinc-500 font-medium">{formatAppointmentDate(appointment.date)}</Text>
                                            <Text className="text-2xl font-semibold text-zinc-900 leading-tight">
                                                {appointment.hour}
                                            </Text>
                                            <Text className="text-xs text-zinc-500">
                                                {appointment.serviceName}
                                            </Text>
                                        </View>
                                    </View>

                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        className="rounded-full bg-amber-600 px-4 py-2"
                                        onPress={() => showDetails(appointment.id)}
                                    >
                                        <Text className="text-xs font-medium text-white">
                                            Ver detalhes
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            ))
                            :
                            <View></View>
                    }
                </ScrollView>

                <Modal
                    visible={isModalVisible}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setIsModalVisible(false)}
                >
                    <BlurView
                        intensity={40}
                        tint="light"
                        className="flex-1 bg-black/10"
                    >
                        <View className="flex-1 justify-end">
                            <View className="rounded-t-[40px] bg-white/90 px-6 pt-4 pb-8">
                                <View className="mb-4 items-center">
                                    <View className="h-1 w-12 rounded-full bg-zinc-300" />
                                </View>

                                <Text className="mb-4 text-lg font-semibold text-zinc-900">
                                    Detalhes do Agendamento
                                </Text>

                                <View className="gap-3">
                                    <DetailRow label="Serviço" value={selectedAppointment?.serviceName || ""} />
                                    <DetailRow label="Profissional" value={selectedAppointment?.professionalName || ""} />
                                    {
                                        isAdmin &&
                                        <DetailRow label="Cliente" value={selectedAppointment?.userName || ""} />
                                    }
                                    <DetailRow label="Data" value={formatAppointmentDate(selectedAppointment?.date || "")} />
                                    <DetailRow label="Horário" value={selectedAppointment?.hour || ""} />
                                    <DetailRow label="Valor" value={formatCurrency(selectedAppointment?.price || 0)} />
                                    <DetailRow label="Valor" value={statusLabel[selectedAppointment?.status || ""]} />
                                </View>

                                <View className="mt-6 gap-3">
                                    <TouchableOpacity
                                        activeOpacity={0.9}
                                        className="items-center justify-center rounded-full border border-red-200 bg-red-50 py-3"
                                        onPress={() => setModalVisible(true)}
                                    >
                                        <Text className="text-sm font-semibold text-red-500">
                                            Cancelar Agendamento
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        activeOpacity={0.9}
                                        className="items-center justify-center rounded-full bg-zinc-900 py-3"
                                        onPress={() => setIsModalVisible(false)}
                                    >
                                        <Text className="text-sm font-semibold text-white">
                                            Fechar
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    </BlurView>

                    <Modal
                        animationType="fade"
                        transparent={true}
                        visible={modalVisible}
                        onRequestClose={() => setModalVisible(false)}
                    >
                        <View className="flex-1 items-center justify-center bg-black/50 px-6">
                            <View className="w-full rounded-3xl bg-white p-6 shadow-xl">
                                <Text className="text-center text-lg font-semibold text-zinc-900">
                                    Confirmar Cancelamento
                                </Text>
                                <Text className="mt-2 text-center text-sm text-zinc-500">
                                    Tem certeza que deseja cancelar este agendamento? Esta ação não pode ser desfeita.
                                </Text>

                                <View className="mt-6 flex-row gap-3">
                                    <TouchableOpacity
                                        onPress={() => setModalVisible(false)}
                                        className="flex-1 items-center justify-center rounded-xl bg-zinc-100 py-3"
                                    >
                                        <Text className="font-medium text-zinc-600">Não</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        onPress={handleCancel}
                                        disabled={isCancelling}
                                        className="flex-1 items-center justify-center rounded-xl bg-red-500 py-3"
                                    >
                                        {isCancelling ? (
                                            <ActivityIndicator color="white" size="small" />
                                        ) : (
                                            <Text className="font-medium text-white">Sim</Text>
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>

                        </View>
                    </Modal>

                </Modal>

            </View>
        </SafeAreaView>
    );
}

type DetailRowProps = {
    label: string;
    value: string;
};

function DetailRow({ label, value }: DetailRowProps) {
    return (
        <View className="flex-row items-center justify-between">
            <Text className="text-xs text-zinc-500">{label}</Text>
            <Text className={`text-sm font-medium text-zinc-900 ${value === "Concluído"
                ? 'text-green-600'
                : value === "Agendado"
                    ? 'text-yellow-600'
                    : value === "Não compareceu"
                        ? 'text-purple-600'
                        : value === "Cancelado"
                            ? 'text-red-600'
                            : 'text-zinc-900'
                }`}>{value}</Text>
        </View>
    );
}