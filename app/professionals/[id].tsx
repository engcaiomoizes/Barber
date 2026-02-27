import { useAuth } from "@/context/AuthContext";
import { useAppointments } from "@/hooks/useAppointments";
import { useProfessionals } from "@/hooks/useProfessionals";
import { useServices } from "@/hooks/useServices";
import { useSettings } from "@/hooks/useSettings";
import { getOptimizedUrl, uploadToCloudinary } from "@/lib/cloudinary";
import { db } from "@/lib/firebase";
import { daysLabel, daysOrder, generateTimeSlots } from "@/lib/utils";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { CalendarDays } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Professional = {
    id: string;
    name: string;
    specialty: string;
    rating: string;
    isAvailable?: boolean;
    isSpecial?: boolean;
    photoURL?: string;
    phone?: string;
    email?: string;
    servicesIds?: string[];
    work_schedule?: {
        [key: string]: string[];
    };
    createdAt?: Date;
    updatedAt?: Date;
};

type Service = {
    id: string;
    name: string;
    duration: string;
    price: string;
    icon: string;
};

export default function ProfessionalScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const { professionals, loading } = useProfessionals(id);
    const { services } = useServices();
    const { isAdmin } = useAuth();

    if (loading) {
        return (
            <View className="flex-1 items-center justify-center bg-zinc-50">
                <ActivityIndicator size="large" color="#d97706" />
            </View>
        );
    }

    if (professionals.length === 0) {
        return (
            <View className="flex-1 items-center justify-center bg-zinc-50">
                <Text className="text-lg font-semibold text-zinc-900">Profissional não encontrado</Text>
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-zinc-50">
            {isAdmin ? <AdminView professional={professionals[0]} services={services} /> : <ClientView professional={professionals[0]} services={services} />}
        </SafeAreaView>
    );
}

type FormData = {
    name: string;
    specialty: string;
    rating: number;
    isAvailable?: boolean;
    isSpecial?: boolean;
    photoURL?: string;
    phone?: string;
    email?: string;
    servicesIds?: string[];
    work_schedule: Record<string, string[]>;
};

function AdminView({ professional, services }: { professional: Professional, services: Service[] }) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const { appointments } = useAppointments(undefined, professional.id, "scheduled");
    const { settings } = useSettings();

    const appointment = appointments[0];

    const {
        control,
        reset,
        handleSubmit,
        formState: { errors },
    } = useForm<FormData>();
    const onSubmit = async (data: FormData) => {
        try {
            setIsSubmitting(true);

            const professionalsRef = doc(db, "professionals", professional.id);

            await updateDoc(professionalsRef, {
                name: data.name,
                specialty: data.specialty,
                servicesIds: data.servicesIds,
                phone: data.phone || null,
                email: data.email || null,
                work_schedule: data.work_schedule,
                // isAvailable: true,
                // rating: 0,
                updatedAt: serverTimestamp(),
            });

            Alert.alert("Sucesso", "Alterações salvas com sucesso!", [
                { text: "OK", onPress: () => router.back() }
            ]);
        } catch (err) {
            console.error("Erro ao salvar alterações:", err);
            Alert.alert("Erro", "Não foi possível salvar as alterações.");
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        if (professional) {
            reset({
                name: professional.name,
                specialty: professional.specialty,
                servicesIds: professional.servicesIds,
                work_schedule: professional.work_schedule,
            });
        }
    }, [professional]);

    const handleDelete = async () => {
        try {
            setIsDeleting(true);

            const docRef = doc(db, "professionals", professional.id);
            await deleteDoc(docRef);

            setModalVisible(false);
            Alert.alert("Sucesso", "Profissional deletado com sucesso!", [
                { text: "OK", onPress: () => router.back() }
            ]);
        } catch (err) {
            console.error("Erro ao deletar profissional:", err);
            Alert.alert("Erro", "Não foi possível deletar o profissional.");
        } finally {
            setIsDeleting(false);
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

                const professionalRef = doc(db, "professionals", professional.id);

                await updateDoc(professionalRef, {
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

    if (!settings) {
        return (
            <View className="flex-1 items-center justify-center bg-zinc-50">
                <ActivityIndicator size="large" color="#d97706" />
            </View>
        );
    }

    return (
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
                        !professional?.photoURL ? (
                            <View className="h-24 w-24 items-center justify-center rounded-full bg-zinc-200">
                                <Text className="text-3xl font-semibold text-zinc-700">
                                    {settings?.name?.charAt(0) || 'C'}
                                </Text>
                            </View>
                        ) : (
                            <View className='w-24 h-24'>
                                <Image
                                    source={getOptimizedUrl(professional.photoURL)}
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
                        {professional.name || 'Nome do usuário'}
                    </Text>
                    <Text className="mt-1 text-xs text-zinc-500">
                        {professional.phone || '(00) 00000-0000'}
                    </Text>
                </View>

                {/* Card de Agendamento */}
                {
                    appointment ?
                        <View className="rounded-3xl bg-white p-4 shadow-sm border border-zinc-100 flex-row items-center justify-between">
                            <View className="flex-row items-center gap-3">
                                <View className="h-11 w-11 items-center justify-center rounded-2xl bg-amber-50">
                                    <CalendarDays size={22} color="#d97706" />
                                </View>
                                <View>
                                    <Text className="text-xs text-zinc-500">Próximo agendamento</Text>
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
                                onPress={() => router.push({
                                    pathname: "/admin/schedules/[id]",
                                    params: { id: appointment.id }
                                })}
                            >
                                <Text className="text-xs font-medium text-white">
                                    Ver detalhes
                                </Text>
                            </TouchableOpacity>
                        </View>
                        :
                        <View className="rounded-3xl bg-white p-4 shadow-sm border border-zinc-100 flex-row items-center justify-between">
                            <View className="flex-row items-center gap-3">
                                <Text className="font-semibold text-zinc-500 leading-tight">Nenhum agendamento registrado.</Text>
                            </View>
                        </View>
                }

                {/* Formulário */}
                <View className="gap-4 mt-8">
                    <Controller
                        control={control}
                        name="name"
                        rules={{ required: true }}
                        render={({ field: { value, onChange } }) => (
                            <InputField
                                label="Nome"
                                placeholder="Nome do profissional"
                                value={value}
                                onChangeText={onChange}
                                editable={true}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="specialty"
                        rules={{ required: true }}
                        render={({ field: { value, onChange } }) => (
                            <InputField
                                label="Especialidade"
                                placeholder="Especialidade do profissional"
                                value={value}
                                onChangeText={onChange}
                                editable={true}
                            />
                        )}
                    />
                    <View>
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
                        render={({ field: { value, onChange } }) => (
                            <InputField
                                label="Telefone"
                                placeholder="Telefone do profissional"
                                value={value}
                                onChangeText={onChange}
                                editable={true}
                            />
                        )}
                    />
                    <Controller
                        control={control}
                        name="email"
                        render={({ field: { value, onChange } }) => (
                            <InputField
                                label="E-mail"
                                placeholder="E-mail do profissional"
                                value={value}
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
                                Salvar alterações
                            </Text>
                        )}
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.8} className="items-center" onPress={() => setModalVisible(true)}>
                        <Text className="text-xs font-medium text-red-500">
                            Excluir profissional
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

        </KeyboardAvoidingView>
    );
}

function ClientView({ professional, services }: { professional: Professional, services: Service[] }) {
    return (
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
                {!professional.photoURL ? (
                    <View className="h-24 w-24 items-center justify-center rounded-full bg-zinc-200">
                        <Text className="text-3xl font-semibold text-zinc-700">
                            {professional.name.charAt(0) || 'C'}
                        </Text>
                    </View>
                ) : (
                    <View className='w-24 h-24'>
                        <Image
                            source={getOptimizedUrl(professional.photoURL)}
                            placeholder="|rF?hV%2WCj[ayj[a|j[ayofayayj[ayj[ayayj["
                            contentFit="cover"
                            transition={500}
                            style={{ width: "100%", height: "100%" }}
                        />
                    </View>
                )}

                <Text className="mt-4 text-lg font-semibold text-zinc-900">
                    {professional.name || 'Nome do profissional'}
                </Text>
                <Text className="mt-1 text-xs text-zinc-500">
                    {professional.specialty || 'Especialidade'}
                </Text>
                <Text className="mt-3 text-sm font-semibold text-zinc-900">
                    {professional.phone || '(00) 00000-0000'}
                </Text>
            </View>
            <View className="gap-3 items-center">
                <Text className="text-sm text-zinc-600 font-semibold">Serviços</Text>
                <View className="flex-row flex-wrap gap-2">
                    {services.filter(s => professional.servicesIds?.includes(s.id)).map((service) => (
                        <View
                            key={service.id}
                            className="px-4 py-2 rounded-full border bg-amber-100 border-amber-600"
                        >
                            <Text className="text-xs font-medium text-amber-700">
                                {service.name}
                            </Text>
                        </View>
                    ))}
                </View>
            </View>
        </ScrollView>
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
