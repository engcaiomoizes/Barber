import { useAuth } from "@/context/AuthContext";
import { useServices } from "@/hooks/useServices";
import { useUserProfile } from "@/hooks/useUserProfile";
import { db } from "@/lib/firebase";
import { formatCurrency } from "@/lib/utils";
import { router } from "expo-router";
import { deleteDoc, doc } from "firebase/firestore";
import {
    CalendarDays,
    Droplets,
    Edit,
    Flame,
    Gem,
    Package,
    Scissors,
    Sparkles, Trash2, Zap
} from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ICON_OPTIONS = [
    { icon: Scissors, name: "Scissors" },
    { icon: Sparkles, name: "Sparkles" },
    { icon: Droplets, name: "Droplets" },
    { icon: Zap, name: "Zap" },
    { icon: Package, name: "Package" },
    { icon: Flame, name: "Flame" },
    { icon: Gem, name: "Gem" },
];

export default function ServicesScreen() {
    const { isAdmin } = useAuth();

    const { services, loading } = useServices(undefined, undefined, !isAdmin);
    const { userProfile } = useUserProfile();

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const confirmDelete = (id: string) => {
        setSelectedId(id);
        setModalVisible(true);
    };

    const handleDelete = async () => {
        if (!selectedId) return;

        try {
            setIsDeleting(true);

            const docRef = doc(db, "services", selectedId);
            await deleteDoc(docRef);

            setModalVisible(false);
            Alert.alert("Sucesso", "Serviço deletado com sucesso!");
        } catch (err) {
            console.error("Erro ao deletar serviço:", err);
            Alert.alert("Erro", "Não foi possível deletar o serviço.");
        } finally {
            setIsDeleting(false);
            setSelectedId(null);
        }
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
                        Lista de Serviços
                    </Text>
                    <Text className="mt-1 text-xs text-zinc-500">
                        Abaixo estão todos os serviços da nossa barbearia.
                    </Text>
                </View>

                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{
                        paddingHorizontal: 24,
                        paddingVertical: 24,
                    }}
                    showsVerticalScrollIndicator={false}
                >
                    <View className="gap-3">
                        {services.map((service) => {
                            const iconOption = ICON_OPTIONS.find(i => i.name === service.icon);
                            const IconComponent = iconOption ? iconOption.icon : Scissors;

                            return (
                                <TouchableOpacity
                                    key={service.id}
                                    activeOpacity={0.9}
                                    className="flex-row items-center gap-4 rounded-3xl bg-white p-4 shadow-sm border border-zinc-100"
                                >
                                    {/* Foto placeholder */}
                                    <View className="h-14 w-14 items-center justify-center rounded-full bg-amber-50">
                                        <IconComponent size={24} color="#d97706" />
                                    </View>

                                    <View className="flex-1 flex-row justify-between">
                                        <View>
                                            <Text className="text-sm font-semibold text-zinc-900">
                                                {service.name}
                                            </Text>
                                            <Text className="mt-0.5 text-xs text-zinc-500">
                                                {service.duration} min.
                                            </Text>
                                            <Text className="mt-1 text-xs font-medium text-amber-600">
                                                {formatCurrency(Number(service.price))}
                                            </Text>
                                        </View>
                                        {isAdmin ? (
                                            <View className="flex-row items-center gap-4">
                                                <Edit size={16} color="blue" onPress={() => router.push({
                                                    pathname: "/services/[id]",
                                                    params: { id: service.id }
                                                })} />
                                                <Trash2 size={16} color="red" onPress={() => confirmDelete(service.id)} />
                                            </View>
                                        ) : (
                                            <View className="justify-center">
                                                <CalendarDays size={24} color="#d97706" onPress={() => router.push({
                                                    pathname: "/scheduling/barber-select",
                                                    params: {
                                                        userId: userProfile?.uid,
                                                        userName: userProfile?.nome,
                                                        serviceId: service.id,
                                                        serviceName: service.name,
                                                    }
                                                })} />
                                            </View>
                                        )}
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </ScrollView>

                <Modal
                    animationType="fade"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View className="flex-1 items-center justify-center bg-black/50 px-6">
                        <View className="w-full rounded-3xl bg-white p-6 shadow-xl">
                            <Text className="text-center text-lg font-semibold text-zinc-900">
                                Confirmar Exclusão
                            </Text>
                            <Text className="mt-2 text-center text-sm text-zinc-500">
                                Tem certeza que deseja deletar este serviço? Esta ação não pode ser desfeita.
                            </Text>

                            <View className="mt-6 flex-row gap-3">
                                <TouchableOpacity
                                    onPress={() => setModalVisible(false)}
                                    className="flex-1 items-center justify-center rounded-xl bg-zinc-100 py-3"
                                >
                                    <Text className="font-medium text-zinc-600">Cancelar</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={handleDelete}
                                    disabled={isDeleting}
                                    className="flex-1 items-center justify-center rounded-xl bg-red-500 py-3"
                                >
                                    {isDeleting ? (
                                        <ActivityIndicator color="white" size="small" />
                                    ) : (
                                        <Text className="font-medium text-white">Excluir</Text>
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