import { useServices } from "@/hooks/useServices";
import { formatCurrency } from "@/lib/utils";
import { useLocalSearchParams } from "expo-router";
import {
    Droplets,
    Flame,
    Gem,
    Package,
    Scissors,
    Sparkles,
    Zap
} from "lucide-react-native";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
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

export default function ServiceScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    const { services, loading } = useServices(undefined, id);

    const service = services[0];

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
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}