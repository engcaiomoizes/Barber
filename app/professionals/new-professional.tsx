import { useServices } from "@/hooks/useServices";
import { useSettings } from "@/hooks/useSettings";
import { db } from "@/lib/firebase";
import { daysLabel, daysOrder, generateTimeSlots } from "@/lib/utils";
import { router } from "expo-router";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type FormData = {
    name: string;
    specialty: string;
    servicesIds: string[];
    phone?: string;
    email?: string;
    work_schedule: Record<string, string[]>;
};

export default function NewProfessionalScreen() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { services, loading } = useServices();
    const { settings } = useSettings();

    console.log(settings?.openingHours);

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>({
        defaultValues: {
            servicesIds: [],
            work_schedule: {},
        }
    });
    const onSubmit = async (data: FormData) => {
        try {
            setIsSubmitting(true);

            const professionalsRef = collection(db, "professionals");

            await addDoc(professionalsRef, {
                name: data.name,
                specialty: data.specialty,
                servicesIds: data.servicesIds,
                phone: data.phone || null,
                email: data.email || null,
                work_schedule: data.work_schedule,
                isAvailable: true,
                rating: 0,
                createdAt: serverTimestamp(),
            });

            Alert.alert("Sucesso", "Profissional cadastrado com sucesso!", [
                { text: "OK", onPress: () => router.back() }
            ]);
        } catch (err) {
            console.error("Erro ao cadastrar profissional:", err);
            Alert.alert("Erro", "Não foi possível cadastrar o profissional.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading || !settings) {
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
                        Cadastro de Profissional
                    </Text>
                    <Text className="mt-1 text-xs text-zinc-500">
                        Preencha os dados para cadastrar um novo profissional.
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
                                name="specialty"
                                rules={{ required: true }}
                                render={({ field: { onChange, value } }) => (
                                    <InputField
                                        label="Especialidade"
                                        placeholder="Especialidade do profissional"
                                        value={value ?? ""}
                                        onChangeText={onChange}
                                        editable={true}
                                    />
                                )}
                            />
                            <View className="mt-4">
                                <Text className="text-xs font-medium text-zinc-600 mb-2">
                                    Serviços
                                </Text>
                                <Controller
                                    control={control}
                                    name="servicesIds"
                                    rules={{ required: "Selecione ao menos um serviço" }}
                                    render={({ field: { onChange, value = [] } }) => (
                                        <View className="flex-row flex-wrap gap-2">
                                            {services.map((service) => {
                                                const isSelected = value.includes(service.id);

                                                return (
                                                    <TouchableOpacity
                                                        key={service.id}
                                                        onPress={() => {
                                                            const newValue = isSelected
                                                                ? value.filter((id: string) => id !== service.id)
                                                                : [...value, service.id];
                                                            onChange(newValue);
                                                        }}
                                                        activeOpacity={0.7}
                                                        className={`px-4 py-2 rounded-full border ${isSelected
                                                                ? 'bg-amber-100 border-amber-600'
                                                                : 'bg-white border-zinc-200'
                                                            }`}
                                                    >
                                                        <Text className={`text-xs font-medium ${isSelected ? 'text-amber-700' : 'text-zinc-600'
                                                            }`}>
                                                            {service.name}
                                                        </Text>
                                                    </TouchableOpacity>
                                                );
                                            })}
                                        </View>
                                    )}
                                />
                            </View>
                            <Controller
                                control={control}
                                name="phone"
                                render={({ field: { onChange, value } }) => (
                                    <InputField
                                        label="Telefone"
                                        placeholder="Telefone do profissional"
                                        value={value ?? ""}
                                        onChangeText={onChange}
                                        editable={true}
                                    />
                                )}
                            />
                            <Controller
                                control={control}
                                name="email"
                                render={({ field: { onChange, value } }) => (
                                    <InputField
                                        label="E-mail"
                                        placeholder="E-mail do profissional"
                                        value={value ?? ""}
                                        onChangeText={onChange}
                                        editable={true}
                                    />
                                )}
                            />
                            <View>
                                <Text className="text-sm font-bold text-zinc-800 mb-1">Agenda Semanal</Text>
                                <Text className="text-xs text-zinc-500 mb-4">Selecione os horários que este profissional atenderá.</Text>

                                <Controller
                                    control={control}
                                    name="work_schedule"
                                    render={({ field: { onChange, value = {} } }) => (
                                        <View>
                                            {daysOrder.map((day) => {
                                                const config = settings.openingHours[day];
                                                if (!config.active) return null;

                                                const possibleSlots = generateTimeSlots(config.open, config.close);
                                                const daySelectedSlots = value[day] || [];

                                                return (
                                                    <View key={day} className="mb-6 bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm">
                                                        <View className="flex-row justify-between items-center mb-3">
                                                            <Text className="capitalize font-semibold text-zinc-900">{daysLabel[day] || day}</Text>
                                                            <TouchableOpacity
                                                                onPress={() => {
                                                                    const isAllSelected = daySelectedSlots.length === possibleSlots.length;
                                                                    onChange({ ...value, [day]: isAllSelected ? [] : possibleSlots });
                                                                }}
                                                            >
                                                                <Text className="text-[10px] font-bold text-amber-600 uppercase">
                                                                    {daySelectedSlots.length === possibleSlots.length ? "Desmarcar tudo" : "Selecionar tudo"}
                                                                </Text>
                                                            </TouchableOpacity>
                                                        </View>

                                                        <View className="flex-row flex-wrap gap-2">
                                                            {possibleSlots.map(hour => {
                                                                const isSelected = daySelectedSlots.includes(hour);
                                                                return (
                                                                    <TouchableOpacity
                                                                        key={hour}
                                                                        onPress={() => {
                                                                            const newValue = isSelected
                                                                                ? daySelectedSlots.filter(h => h !== hour)
                                                                                : [...daySelectedSlots, hour].sort();
                                                                            onChange({ ...value, [day]: newValue });
                                                                        }}
                                                                        className={`px-3 py-2 rounded-lg border ${isSelected ? 'bg-amber-500 border-amber-500' : 'bg-zinc-50 border-zinc-200'
                                                                            }`}
                                                                    >
                                                                        <Text className={`text-[11px] ${isSelected ? 'text-white font-bold' : 'text-zinc-600'}`}>
                                                                            {hour}
                                                                        </Text>
                                                                    </TouchableOpacity>
                                                                )
                                                            })}
                                                        </View>
                                                    </View>
                                                )
                                            })
                                            }
                                        </View>
                                    )}
                                />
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