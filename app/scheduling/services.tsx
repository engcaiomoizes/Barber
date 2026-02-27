import { useServices } from '@/hooks/useServices';
import { router, useLocalSearchParams } from 'expo-router';
import { Clock, Scissors } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function formatCurrency(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export default function ServiceSelectionScreen() {
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const { services, loading } = useServices(undefined, undefined, true);

  const { userId, userName } = useLocalSearchParams();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-zinc-50">
        <ActivityIndicator size="large" color="#d97706" />
      </View>
    );
  }

  if (services.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-zinc-50">
        <Text className="text-lg font-semibold text-zinc-900">Nenhum serviço encontrado</Text>
      </View>
    );
  }

  const handleContinue = () => {
    if (!selectedServiceId) return;

    const selectedService = services.find(
      (service) => service.id === selectedServiceId
    );

    router.push({
      pathname: '/scheduling/barber-select',
      params: {
        userId,
        userName,
        serviceId: selectedService?.id,
        serviceName: selectedService?.name,
        price: selectedService?.price,
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-50">
      <View className="flex-1">
        <View className="px-6 pt-4 pb-2">
          <Text className="text-lg font-semibold text-zinc-900">
            Selecione o serviço
          </Text>
          <Text className="mt-1 text-xs text-zinc-500">
            Escolha o tipo de atendimento para continuar com o agendamento.
          </Text>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 24, paddingVertical: 8, gap: 12 }}
          showsVerticalScrollIndicator={false}
        >
          {services.map((service) => {
            const isSelected = selectedServiceId === service.id;

            return (
              <Pressable
                key={service.id}
                onPress={() => setSelectedServiceId(service.id)}
                className={`rounded-3xl bg-white p-4 shadow-sm border flex-row items-center justify-between ${
                  isSelected ? 'border-amber-600' : 'border-zinc-100'
                }`}
              >
                <View className="flex-row items-center gap-3">
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-amber-50">
                    <Scissors size={20} color="#d97706" />
                  </View>
                  <View>
                    <Text className="text-sm font-semibold text-zinc-900">
                      {service.name}
                    </Text>
                    <View className="mt-1 flex-row items-center gap-2">
                      <View className="flex-row items-center gap-1">
                        <Clock size={14} color="#71717a" />
                        <Text className="text-xs text-zinc-500">
                          {service.duration} min.
                        </Text>
                      </View>
                      <Text className="text-xs text-zinc-400">•</Text>
                      <Text className="text-xs font-medium text-zinc-700">
                        {formatCurrency(Number(service.price))}
                      </Text>
                    </View>
                  </View>
                </View>

                {isSelected && (
                  <View className="h-6 px-2 items-center justify-center rounded-full bg-amber-50">
                    <Text className="text-[10px] font-semibold text-amber-600">
                      SELECIONADO
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="px-6 pb-6 pt-2 bg-zinc-50">
          <TouchableOpacity
            activeOpacity={selectedServiceId ? 0.9 : 1}
            disabled={!selectedServiceId}
            onPress={handleContinue}
            className={`items-center justify-center rounded-full py-3.5 ${
              selectedServiceId ? 'bg-amber-600' : 'bg-zinc-300'
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                selectedServiceId ? 'text-white' : 'text-zinc-500'
              }`}
            >
              Continuar
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

