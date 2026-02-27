import { useAuth } from "@/context/AuthContext";
import { useProfessionals } from "@/hooks/useProfessionals";
import { getOptimizedUrl } from "@/lib/cloudinary";
import { db } from "@/lib/firebase";
import { Image } from "expo-image";
import { router } from "expo-router";
import { deleteDoc, doc } from "firebase/firestore";
import { Trash2 } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfessionalsScreen() {
    const { professionals, loading } = useProfessionals();
    const { isAdmin } = useAuth();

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

            const docRef = doc(db, "professionals", selectedId);
            await deleteDoc(docRef);

            setModalVisible(false);
            Alert.alert("Sucesso", "Profissional deletado com sucesso!");
        } catch (err) {
            console.error("Erro ao deletar profissional:", err);
            Alert.alert("Erro", "Não foi possível deletar o profissional.");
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
                        Lista de Profissionais
                    </Text>
                    <Text className="mt-1 text-xs text-zinc-500">
                        Abaixo estão todos os profissionais da nossa barbearia.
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
                        {
                            professionals.length > 0 ?
                                professionals.map((barber) => (
                                    <TouchableOpacity
                                        key={barber.id}
                                        activeOpacity={0.9}
                                        className="flex-row items-center gap-4 rounded-3xl bg-white p-4 shadow-sm border border-zinc-100"
                                        onPress={() => router.push({
                                            pathname: "/professionals/[id]",
                                            params: { id: barber.id },
                                        })}
                                    >
                                        {/* Foto placeholder */}
                                        {!barber.photoURL ? (
                                            <View className="h-14 w-14 items-center justify-center rounded-full bg-zinc-200">
                                                <Text className="text-base font-semibold text-zinc-700">
                                                    {barber.name.charAt(0)}
                                                </Text>
                                            </View>
                                        ) : (
                                            <View className='w-14 h-14'>
                                                <Image
                                                    source={getOptimizedUrl(barber.photoURL)}
                                                    placeholder="|rF?hV%2WCj[ayj[a|j[ayofayayj[ayj[ayayj["
                                                    contentFit="cover"
                                                    transition={500}
                                                    style={{ width: "100%", height: "100%" }}
                                                />
                                            </View>
                                        )}

                                        <View className="flex-1 flex-row justify-between">
                                            <View>
                                                <Text className="text-sm font-semibold text-zinc-900">
                                                    {barber.name}
                                                </Text>
                                                <Text className="mt-0.5 text-xs text-zinc-500">
                                                    {barber.specialty}
                                                </Text>
                                                <Text className="mt-1 text-xs font-medium text-amber-600">
                                                    Ver agenda
                                                </Text>
                                            </View>
                                            {
                                                isAdmin &&
                                                <View className="justify-center">
                                                    <Trash2 size={16} color="red" onPress={() => confirmDelete(barber.id)} />
                                                </View>
                                            }
                                        </View>
                                    </TouchableOpacity>
                                ))
                                :
                                <View className="flex-row items-center justify-center rounded-3xl bg-white p-4 shadow-sm border border-zinc-100">
                                    <Text className="text-sm font-medium">Nenhum profissional encontrado.</Text>
                                </View>
                        }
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
                                Tem certeza que deseja deletar este profissional? Esta ação não pode ser desfeita.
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
    )
}