import { useServices } from "@/hooks/useServices";
import { db } from "@/lib/firebase";
import { router } from "expo-router";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import {
    Droplets,
    Flame,
    Gem,
    Package,
    Scissors,
    Sparkles,
    Zap,
} from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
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

type FormData = {
    name: string;
    duration: string;
    price: string;
    icon?: string;
};

export default function NewServiceScreen() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { services, loading } = useServices();

    const [selectedIcon, setSelectedIcon] = useState("Scissors");

    const {
        control,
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

            const servicesRef = collection(db, "services");

            await addDoc(servicesRef, {
                name: data.name,
                duration: numericDuration,
                price: numericPrice,
                icon: selectedIcon,
                active: true,
                createdAt: serverTimestamp(),
            });

            Alert.alert("Sucesso", "Serviço cadastrado com sucesso!", [
                { text: "OK", onPress: () => router.back() }
            ]);
        } catch (err) {
            console.error("Erro ao cadastrar serviço:", err);
            Alert.alert("Erro", "Não foi possível cadastrar o serviço.");
        } finally {
            setIsSubmitting(false);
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
                        Cadastro de Serviço
                    </Text>
                    <Text className="mt-1 text-xs text-zinc-500">
                        Preencha os dados para cadastrar um novo serviço.
                    </Text>
                </View>

                <KeyboardAvoidingView
                    className="flex-1"
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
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
                        <View className="gap-4">
                            <Controller
                                control={control}
                                name="name"
                                rules={{ required: true }}
                                render={({ field: { onChange, value } }) => (
                                    <InputField
                                        label="Nome"
                                        placeholder="Nome do profissional"
                                        value={value ?? ""}
                                        onChangeText={onChange}
                                        editable={true}
                                    />
                                )}
                            />
                            <Controller
                                control={control}
                                name="duration"
                                rules={{ required: true }}
                                render={({ field: { onChange, value } }) => (
                                    <InputField
                                        label="Duração"
                                        placeholder="Duração do serviço"
                                        keyboardType="number-pad"
                                        value={value ?? ""}
                                        onChangeText={onChange}
                                        editable={true}
                                    />
                                )}
                            />
                            <Controller
                                control={control}
                                name="price"
                                rules={{ required: true }}
                                render={({ field: { onChange, value } }) => (
                                    <InputField
                                        label="Preço"
                                        placeholder="Preço do serviço"
                                        keyboardType="number-pad"
                                        value={value ?? ""}
                                        onChangeText={onChange}
                                        editable={true}
                                    />
                                )}
                            />
                            <View className="mt-4">
                                <Text className="text-xs font-medium text-zinc-600 mb-2">
                                    Ícone
                                </Text>
                                <View className="flex-row gap-2 flex-wrap">
                                    {ICON_OPTIONS.map((icon) => {
                                        const isSelected = selectedIcon === icon.name;

                                        return (
                                            <TouchableOpacity
                                                key={icon.name}
                                                className={`h-14 w-14 items-center justify-center rounded-2xl border ${isSelected ? 'border-amber-600 bg-amber-50' : 'border-zinc-200 bg-white'
                                                    }`}
                                                onPress={() => setSelectedIcon(icon.name)}
                                            >
                                                <icon.icon size={24} color={isSelected ? "#d97706" : "#a1a1aa"} />
                                            </TouchableOpacity>
                                        )
                                    })}
                                </View>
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
                                        Cadastrar
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </View>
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