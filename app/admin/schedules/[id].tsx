import { useAppointments } from "@/hooks/useAppointments";
import { db } from "@/lib/firebase";
import { formatAppointmentDate, formatCurrency, statusLabel } from "@/lib/utils";
import { router, useLocalSearchParams } from "expo-router";
import { doc, increment, serverTimestamp, updateDoc } from "firebase/firestore";
import { Banknote, CalendarDays, Clock, Info, Sparkles, User, UserStar } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AdminScheduleScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    const { appointments, loading } = useAppointments(undefined, undefined, undefined, id);

    const appointment = appointments[0];

    // Modal Concluir
    const [concluirModalVisible, setConcluirModalVisible] = useState(false);
    const [isCompleting, setIsCompleting] = useState(false);

    // Modal Cancelar
    const [modalVisible, setModalVisible] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);

    useEffect(() => {
        if (!loading && !appointment)
            router.back();
    }, [appointment, loading]);

    const handleComplete = async () => {
        try {
            setIsCompleting(true);

            const appointmentsRef = doc(db, "appointments", appointment.id);
            const usersRef = doc(db, "users", appointment.userId);

            await updateDoc(appointmentsRef, {
                status: "completed",
                updatedAt: serverTimestamp(),
            });

            await updateDoc(usersRef, {
                pontos_fidelidade: increment(1),
            });

            setConcluirModalVisible(false);
            Alert.alert("Sucesso", "Agendamento concluído com sucesso!");
        } catch (err) {
            console.error("Erro ao concluir agendamento:", err);
            Alert.alert("Erro", "Não foi possível concluir o agendamento.");
        } finally {
            setIsCompleting(false);
        }
    };

    const handleCancel = async () => {
        if (!appointment) return;

        try {
            setIsCancelling(true);

            const docRef = doc(db, "appointments", appointment.id);
            // await deleteDoc(docRef);

            await updateDoc(docRef, {
                status: "canceled",
                updatedAt: serverTimestamp(),
            });

            setModalVisible(false);
            Alert.alert("Sucesso", "Agendamento cancelado com sucesso!");
        } catch (err) {
            console.error("Erro ao cancelar agendamento:", err);
            Alert.alert("Erro", "Não foi possível cancelar o agendamento.");
        } finally {
            setIsCancelling(false);
        }
    };

    if (loading || !appointment) {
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
                        Detalhes do Agendamento
                    </Text>
                    <Text className="mt-1 text-xs text-zinc-500">
                        Abaixo estão todos os dados do agendamento.
                    </Text>
                </View>

                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{
                        paddingHorizontal: 24,
                        paddingVertical: 16,
                        gap: 12,
                    }}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="rounded-3xl bg-white p-4 shadow-sm border border-zinc-100 items-between gap-3">
                        <View className="flex-row items-center gap-3">
                            <View className="h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                                <User size={22} color="#d97706" />
                            </View>
                            <View className="flex-1">
                                <Text className="text-xs text-zinc-500">Cliente</Text>
                                <Text className="text-xl font-semibold text-zinc-900 leading-tight">
                                    {appointment.userName}
                                </Text>
                            </View>
                        </View>

                        <View className="flex-row items-center gap-3">
                            <View className="h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                                <CalendarDays size={22} color="#d97706" />
                            </View>
                            <View>
                                <Text className="text-xs text-zinc-500">Data</Text>
                                <Text className="text-xl font-semibold text-zinc-900 leading-tight">
                                    {formatAppointmentDate(appointment.date)}
                                </Text>
                            </View>
                        </View>

                        <View className="flex-row items-center gap-3">
                            <View className="h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                                <Clock size={22} color="#d97706" />
                            </View>
                            <View>
                                <Text className="text-xs text-zinc-500">Hora</Text>
                                <Text className="text-xl font-semibold text-zinc-900 leading-tight">
                                    {appointment.hour}
                                </Text>
                            </View>
                        </View>

                        <View className="flex-row items-center gap-3">
                            <View className="h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                                <Info size={22} color="#d97706" />
                            </View>
                            <View>
                                <Text className="text-xs text-zinc-500">Status</Text>
                                <Text className={`text-xl font-semibold leading-tight ${appointment.status === "completed"
                                    ? 'text-green-600'
                                    : appointment.status === "scheduled"
                                        ? 'text-yellow-600'
                                        : appointment.status === "no_show"
                                            ? 'text-purple-600'
                                            : appointment.status === "canceled"
                                                ? 'text-red-600'
                                                : 'text-zinc-900'
                                    }`}>
                                    {statusLabel[appointment.status]}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View className="rounded-3xl bg-white p-4 shadow-sm border border-zinc-100 items-between gap-3">
                        <View className="flex-row items-center gap-3">
                            <View className="h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                                <UserStar size={22} color="#d97706" />
                            </View>
                            <View>
                                <Text className="text-xs text-zinc-500">Profissional</Text>
                                <Text className="text-xl font-semibold text-zinc-900 leading-tight">
                                    {appointment.professionalName}
                                </Text>
                            </View>
                        </View>

                        <View className="flex-row items-center gap-3">
                            <View className="h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                                <Sparkles size={22} color="#d97706" />
                            </View>
                            <View>
                                <Text className="text-xs text-zinc-500">Serviço</Text>
                                <Text className="text-xl font-semibold text-zinc-900 leading-tight">
                                    {appointment.serviceName}
                                </Text>
                            </View>
                        </View>

                        <View className="flex-row items-center gap-3">
                            <View className="h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                                <Banknote size={22} color="#d97706" />
                            </View>
                            <View>
                                <Text className="text-xs text-zinc-500">Preço total</Text>
                                <Text className="text-xl font-semibold text-zinc-900 leading-tight">
                                    {formatCurrency(appointment.price)}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {
                        appointment.status === "scheduled" &&
                        <View className="flex-row items-center gap-3">
                            <TouchableOpacity
                                className="flex-1 items-center justify-center rounded-xl py-3.5 shadow-sm bg-green-600"
                                activeOpacity={0.8}
                                onPress={() => setConcluirModalVisible(true)}
                            >
                                <Text className="font-semibold text-white text-sm">Concluir</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                className="flex-1 items-center justify-center rounded-xl py-3.5 shadow-sm bg-red-600"
                                activeOpacity={0.8}
                                onPress={() => setModalVisible(true)}
                            >
                                <Text className="font-semibold text-white text-sm">Cancelar</Text>
                            </TouchableOpacity>
                        </View>
                    }

                    <View className="mt-4">
                        <Text className="font-semibold text-zinc-900">
                            Dados de Contato
                        </Text>
                        <Text className="mt-1 text-xs text-zinc-500">
                            Caso necessário, entre em contato com o cliente.
                        </Text>
                    </View>
                </ScrollView>

                <Modal
                    animationType="fade"
                    transparent={true}
                    visible={concluirModalVisible}
                    onRequestClose={() => setConcluirModalVisible(false)}
                >
                    <View className="flex-1 items-center justify-center bg-black/50 px-6">
                        <View className="w-full rounded-3xl bg-white p-6 shadow-xl">
                            <Text className="text-center text-lg font-semibold text-zinc-900">
                                Concluir Agendamento?
                            </Text>
                            <Text className="mt-2 text-center text-sm text-zinc-500">
                                Ao concluir, o cliente receberá 1 selo de fidelidade.
                            </Text>

                            <View className="mt-6 flex-row gap-3">
                                <TouchableOpacity
                                    onPress={() => setConcluirModalVisible(false)}
                                    className="flex-1 items-center justify-center rounded-xl bg-zinc-100 py-3"
                                >
                                    <Text className="font-medium text-zinc-600">Não</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handleComplete}
                                    disabled={isCompleting}
                                    className="flex-1 items-center justify-center rounded-xl bg-green-500 py-3"
                                >
                                    {isCompleting ? (
                                        <ActivityIndicator color="white" size="small" />
                                    ) : (
                                        <Text className="font-medium text-white">Sim</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>

                    </View>
                </Modal>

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

            </View>
        </SafeAreaView>
    );
}