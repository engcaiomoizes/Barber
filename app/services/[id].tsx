import { useServices } from "@/hooks/useServices";
import { db } from "@/lib/firebase";
import { formatCurrency } from "@/lib/utils";
import { router, useLocalSearchParams } from "expo-router";
import { deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import {
    Droplets,
    Flame,
    Gem,
    Package,
    Scissors,
    Sparkles,
    Zap
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type FormData = {
    name: string;
    duration: string;
    price: string;
    active: boolean;
};

const ICON_OPTIONS = [
    { icon: Scissors, name: "Scissors" },
    { icon: Sparkles, name: "Sparkles" },
    { icon: Droplets, name: "Droplets" },
    { icon: Zap, name: "Zap" },
    { icon: Package, name: "Package" },
    { icon: Flame, name: "Flame" },
    { icon: Gem, name: "Gem" },
];

export default function ServiceScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    const { services, loading } = useServices(undefined, id);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const service = services[0];

    const {
        control,
        reset,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>();
    const onSubmit = async (data: FormData) => {
        try {
            setIsSubmitting(true);

            const numericPrice = parseFloat(
                data.price
                    .replace("R$ ", "")
                    .replace(/\./g, "")
                    .replace(",", ".")
            );

            const numericDuration = parseInt(data.duration.toString(), 10);

            const servicesRef = doc(db, "services", service.id);

            await updateDoc(servicesRef, {
                name: data.name,
                duration: numericDuration,
                price: numericPrice,
                active: data.active,
                updatedAt: serverTimestamp(),
            });

            Alert.alert("Sucesso", "Serviço atualizado com sucesso!", [
                { text: "OK", onPress: () => router.back() }
            ]);
        } catch (err) {
            console.error("Erro ao atualizar serviço:", err);
            Alert.alert("Erro", "Não foi possível atualizar o serviço.");
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        if (service) {
            reset({
                name: service.name,
                duration: String(service.duration),
                price: Number(service.price).toFixed(2).replace('.', ','),
                active: service.active,
            });
        }
    }, [service]);

    const handleDelete = async () => {
        try {
            setIsDeleting(true);

            const docRef = doc(db, "services", service.id);
            await deleteDoc(docRef);

            setModalVisible(false);
            Alert.alert("Sucesso", "Serviço deletado com sucesso!", [
                { text: "OK", onPress: () => router.back() }
            ]);
        } catch (err) {
            console.error("Erro ao deletar serviço:", err);
            Alert.alert("Erro", "Não foi possível deletar o serviço.");
        } finally {
            setIsDeleting(false);
        }
    };

    if (loading || !service) {
        return (
            <View className="flex-1 items-center justify-center bg-zinc-50">
                <ActivityIndicator size="large" color="#d97706" />
            </View>
        );
    }

    const iconOption = ICON_OPTIONS.find(i => i.name === service.icon);
    const IconComponent = iconOption ? iconOption.icon : Scissors;

    return (
        <SafeAreaView className="flex-1 bg-zinc-50">
            <KeyboardAvoidingView
                className="flex-1"
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{
                        paddingHorizontal: 24,
                        paddingVertical: 24,
                    }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View className="items-center mb-8">
                        {/* Foto de perfil placeholder */}
                        <View className="h-24 w-24 items-center justify-center rounded-full bg-amber-50 border border-amber-200">
                            <IconComponent color="#d97706" size={32} />
                        </View>
                        <TouchableOpacity activeOpacity={0.8} className="mt-3">
                            <Text className="text-xs font-medium text-amber-600">
                                Alterar ícone
                            </Text>
                        </TouchableOpacity>

                        <Text className="mt-4 text-lg font-semibold text-zinc-900">
                            {service.name || 'Nome do serviço'}
                        </Text>
                        <Text className="mt-1 text-xs text-zinc-500">
                            {service.duration || '00'} min.
                        </Text>
                        <Text className="mt-1 text-sm font-semibold" style={{ color: "#d97706" }}>
                            {formatCurrency(Number(service.price)) || 'R$ 0,00'}
                        </Text>
                    </View>

                    {/* Formulário */}
                    <View className="gap-4 mt-8">
                        <Controller
                            control={control}
                            name="name"
                            rules={{ required: true }}
                            render={({ field: { value, onChange } }) => (
                                <InputField
                                    label="Nome"
                                    placeholder="Nome do serviço"
                                    value={value}
                                    onChangeText={onChange}
                                    editable={true}
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="duration"
                            rules={{ required: true }}
                            render={({ field: { value, onChange } }) => (
                                <InputField
                                    label="Duração"
                                    placeholder="Duração do serviço"
                                    value={value}
                                    onChangeText={onChange}
                                    editable={true}
                                    keyboardType="number-pad"
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="price"
                            rules={{ required: true }}
                            render={({ field: { value, onChange } }) => (
                                <InputField
                                    label="Preço"
                                    placeholder="Preço do serviço"
                                    value={value}
                                    onChangeText={onChange}
                                    editable={true}
                                    keyboardType="number-pad"
                                />
                            )}
                        />
                        <View className="flex-row items-center gap-2">
                            <Controller
                                control={control}
                                name="active"
                                render={({ field: { value, onChange } }) => (
                                    <Switch
                                        value={value}
                                        onValueChange={onChange}
                                        trackColor={{ false: '#e4e4e7', true: '#f87171' }}
                                        thumbColor="#ffffff"
                                    />
                                )}
                            />
                            <Text className="text-zinc-500">Ativo</Text>
                        </View>
                    </View>

                    {/* Botão de envio */}
                    <View className="mt-8 gap-4 pb-6">
                        <TouchableOpacity
                            activeOpacity={isSubmitting ? 1 : 0.9}
                            disabled={isSubmitting}
                            onPress={handleSubmit(onSubmit)}
                            className="items-center justify-center rounded-xl py-3.5 shadow-sm bg-[#d97706]"
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color="#ffffff" size={18} />
                            ) : (
                                <Text className="text-sm font-semibold text-white">
                                    Salvar alterações
                                </Text>
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.8} className="items-center" onPress={() => setModalVisible(true)}>
                            <Text className="text-xs font-medium text-red-500">
                                Excluir serviço
                            </Text>
                        </TouchableOpacity>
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

            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

type InputFieldProps = {
    label: string;
    placeholder?: string;
    secureTextEntry?: boolean;
    keyboardType?:
    | 'default'
    | 'email-address'
    | 'phone-pad'
    | 'numeric'
    | 'number-pad';
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
    // Icon: typeof User;
    value?: string;
    onChangeText: (text: string) => void;
    editable?: boolean;
};

function InputField({
    label,
    placeholder,
    secureTextEntry,
    keyboardType = 'default',
    autoCapitalize = 'none',
    // Icon,
    value,
    onChangeText,
    editable = true,
}: InputFieldProps) {
    return (
        <View className="gap-1.5">
            <Text className="text-xs font-medium text-zinc-600">{label}</Text>
            <View className="flex-row items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2.5">
                {/* <Icon size={18} color="#a1a1aa" /> */}
                <TextInput
                    className="flex-1 text-sm text-zinc-900"
                    placeholder={placeholder}
                    placeholderTextColor="#a1a1aa"
                    secureTextEntry={secureTextEntry}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    value={value}
                    onChangeText={onChangeText}
                    editable={editable}
                />
            </View>
        </View>
    );
}