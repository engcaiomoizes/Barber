import { TimePicker } from "@/components/TimePicker";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/hooks/useSettings";
import { getOptimizedUrl, uploadToCloudinary } from "@/lib/cloudinary";
import { db } from "@/lib/firebase";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { doc, updateDoc } from "firebase/firestore";
import { Mail, MapPin, Phone, User } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type OpeningHour = {
    open: string;
    close: string;
    active: boolean;
};

type FormData = {
    name: string;
    phone: string;
    address: string;
    email: string;
    openingHours: Record<string, OpeningHour>;
};

const daysOfWeek = [
    { label: "Segunda-feira", value: "segunda" },
    { label: "Terça-feira", value: "terca" },
    { label: "Quarta-feira", value: "quarta" },
    { label: "Quinta-feira", value: "quinta" },
    { label: "Sexta-feira", value: "sexta" },
    { label: "Sábado", value: "sabado" },
    { label: "Domingo", value: "domingo" },
];

export default function DashboardScreen() {
    const { settings, loading } = useSettings();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { isAdmin } = useAuth();

    const { signOutAll } = useAuth();

    const {
        control,
        reset,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>();
    const onSubmit = async (data: FormData) => {
        if (!isAdmin) {
            Alert.alert("Erro", "Usuário não autenticado.");
            return;
        }

        try {
            setIsSubmitting(true);

            const settingsRef = doc(db, "settings", "barbearia");

            await updateDoc(settingsRef, {
                name: data.name,
                phone: data.phone,
                address: data.address,
                email: data.email,
                openingHours: data.openingHours,
            });

            Alert.alert("Sucesso", "Informações atualizadas com sucesso!");
        } catch (err) {
            console.error("Ocorreu um erro ao salvar as alterações:", err);
            Alert.alert("Erro", "Não foi possível atualizar os dados.");
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        if (settings) {
            reset({
                name: settings.name,
                phone: settings.phone,
                address: settings.address,
                email: settings.email,
                openingHours: settings.openingHours,
            });
        }
    }, [settings, reset]);

    const handleSignOut = async () => {
        try {
            await signOutAll();

            // Redireciona para o login
            router.replace("/login");
        } catch (err) {
            Alert.alert("Erro", "Não foi possível sair da conta.");
            console.error(err);
        }
    };

    const [isChangingPhoto, setIsChangingPhoto] = useState(false);

    const pickImageAsync = async () => {
        if (!settings) return;

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            quality: 1,
        });

        if (!result.canceled) {
            try {
                setIsChangingPhoto(true);

                const res = await uploadToCloudinary(result.assets[0].uri);

                const settingsRef = doc(db, "settings", "barbearia");

                await updateDoc(settingsRef, {
                    photoURL: res,
                });
            } catch (err) {
                console.error("Erro ao alterar foto de perfil:", err);
                Alert.alert("Erro", "Não foi possível atualizar sua foto de perfil.");
            } finally {
                setIsChangingPhoto(false);
            }
        } else {
            // alert("You did not select any image.");
        }
    };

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
                        {isChangingPhoto ? (
                            <View className="h-24 w-24 items-center justify-center rounded-full bg-zinc-200">
                                <ActivityIndicator size="large" color="#d97706" />
                            </View>
                        ) : (
                            !settings?.photoURL ? (
                                <View className="h-24 w-24 items-center justify-center rounded-full bg-zinc-200">
                                    <Text className="text-3xl font-semibold text-zinc-700">
                                        {settings?.name?.charAt(0) || 'C'}
                                    </Text>
                                </View>
                            ) : (
                                <View className='w-24 h-24'>
                                    <Image
                                        source={getOptimizedUrl(settings.photoURL)}
                                        placeholder="|rF?hV%2WCj[ayj[a|j[ayofayayj[ayj[ayayj["
                                        contentFit="cover"
                                        transition={500}
                                        style={{ width: "100%", height: "100%" }}
                                    />
                                </View>
                            )
                        )
                        }
                        <TouchableOpacity activeOpacity={0.8} className="mt-3" onPress={pickImageAsync}>
                            <Text className="text-xs font-medium text-amber-600">
                                Alterar foto
                            </Text>
                        </TouchableOpacity>

                        <Text className="mt-4 text-lg font-semibold text-zinc-900">
                            {settings?.name || "Nome da Barbearia"}
                        </Text>
                        <Text className="mt-1 text-xs text-zinc-500">
                            {settings?.email || "email@exemplo.com"}
                        </Text>
                    </View>

                    {/* Formulário do dashboard */}
                    <View className="gap-4">
                        <Controller
                            control={control}
                            name="name"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <InputField
                                    label="Nome"
                                    placeholder="Nome da Barbearia"
                                    Icon={User}
                                    value={value ?? ""}
                                    onChangeText={onChange}
                                    editable={true}
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="phone"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <InputField
                                    label="Telefone"
                                    placeholder="(00) 00000-0000"
                                    Icon={Phone}
                                    value={value ?? ""}
                                    onChangeText={onChange}
                                    editable={true}
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="address"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <InputField
                                    label="Endereço"
                                    placeholder="Rua, número, bairro"
                                    Icon={MapPin}
                                    value={value ?? ""}
                                    onChangeText={onChange}
                                    editable={true}
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="email"
                            render={({ field: { onChange, onBlur, value } }) => (
                                <InputField
                                    label="E-mail"
                                    placeholder="seuemail@exemplo.com"
                                    Icon={Mail}
                                    value={value ?? ""}
                                    onChangeText={onChange}
                                    editable={true}
                                />
                            )}
                        />
                        <Controller
                            control={control}
                            name="openingHours"
                            render={({ field: { onChange, value = {} } }) => (
                                <View className="gap-6">
                                    {daysOfWeek.map((day) => {
                                        const dayConfig = value[day.value] || { open: "08:00", close: "18:00", active: true };
                                        const isClosed = !dayConfig.active;

                                        const updateDay = (updates: Partial<OpeningHour>) => {
                                            onChange({
                                                ...value,
                                                [day.value]: { ...dayConfig, ...updates }
                                            });
                                        };

                                        return (
                                            <View key={day.value} className={`p-4 rounded-2xl border ${isClosed ? 'bg-zinc-50 border-zinc-100' : 'bg-white border-zinc-200'}`}>
                                                {/* Cabeçalho do Dia com Switch */}
                                                <View className="flex-row items-center justify-between mb-4">
                                                    <View>
                                                        <Text className={`font-bold ${isClosed ? 'text-zinc-400' : 'text-zinc-800'}`}>
                                                            {day.label}
                                                        </Text>
                                                        {isClosed && (
                                                            <Text className="text-[10px] text-red-500 font-medium uppercase">
                                                                Estabelecimento Fechado
                                                            </Text>
                                                        )}
                                                    </View>

                                                    <View className="flex-row items-center gap-4">
                                                        <Text className="text-xs text-zinc-500">Fechado</Text>
                                                        <Switch
                                                            value={isClosed}
                                                            onValueChange={(val) => updateDay({ active: !val })}
                                                            trackColor={{ false: '#e4e4e7', true: '#f87171' }}
                                                            thumbColor="#ffffff"
                                                        />
                                                    </View>
                                                </View>

                                                <View
                                                    className={`flex-row gap-4 ${isClosed ? 'opacity-30' : 'opacity-100'}`}
                                                    pointerEvents={isClosed ? 'none' : 'auto'}
                                                >
                                                    <View className="flex-1">
                                                        <TimePicker
                                                            label="Abre às"
                                                            selectedTime={dayConfig.open}
                                                            onTimeChange={(val) => updateDay({ open: val })}
                                                        />
                                                    </View>

                                                    <View className="flex-1">
                                                        <TimePicker
                                                            label="Fecha às"
                                                            selectedTime={dayConfig.close}
                                                            onTimeChange={(val) => updateDay({ close: val })}
                                                        />
                                                    </View>
                                                </View>
                                            </View>
                                        );
                                    })}
                                </View>
                            )}
                        />
                    </View>

                    {/* Botões */}
                    <View className="mt-8 gap-4 pb-6">
                        <TouchableOpacity
                            activeOpacity={isSubmitting ? 1 : 0.9}
                            disabled={isSubmitting}
                            onPress={handleSubmit(onSubmit)}
                            className={`items-center justify-center rounded-xl py-3.5 shadow-sm bg-[#d97706]`}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color="#ffffff" size={18} />
                            ) : (
                                <Text className="text-sm font-semibold text-white">
                                    Salvar alterações
                                </Text>
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity activeOpacity={0.8} className="items-center" onPress={handleSignOut}>
                            <Text className="text-xs font-medium text-red-500">
                                Sair da Conta
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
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
    Icon: typeof User;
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
    Icon,
    value,
    onChangeText,
    editable = true,
}: InputFieldProps) {
    return (
        <View className="gap-1.5">
            <Text className="text-xs font-medium text-zinc-600">{label}</Text>
            <View className="flex-row items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 py-2.5">
                <Icon size={18} color="#a1a1aa" />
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