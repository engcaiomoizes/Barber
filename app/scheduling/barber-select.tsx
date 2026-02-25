import { useProfessionals } from '@/hooks/useProfessionals';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, ChevronRight, User, Zap } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BarberSelectScreen() {
  const [selectedBarberId, setSelectedBarberId] = useState<string | null>(null);
  const { userId, userName, serviceId, serviceName, price } = useLocalSearchParams();
  const { professionals, loading } = useProfessionals();

  console.log(serviceId);

  const filteredBarbers = professionals.filter(barber =>
    barber.servicesIds?.includes(String(serviceId))
  );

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
        <Text className="text-lg font-semibold text-zinc-900">Nenhum barbeiro encontrado</Text>
      </View>
    );
  }

  const handleContinue = () => {
    if (!selectedBarberId) return;

    const barber = professionals.find((b) => b.id === selectedBarberId);
    const barberName = barber?.name ?? '';
    const barberId = barber?.id ?? '';

    router.push({
      pathname: '/scheduling/date-select',
      params: { userId, userName, barberId, barberName, serviceId, serviceName, price },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-50">
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center gap-3 px-6 pt-4 pb-3">
          <TouchableOpacity
            onPress={() => router.back()}
            activeOpacity={0.8}
            className="h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm"
          >
            <ArrowLeft size={18} color="#0f172a" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-zinc-900">
            Escolha o profissional
          </Text>
        </View>

        {/* Lista de barbeiros */}
        <FlatList
          data={filteredBarbers}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingVertical: 8,
            gap: 12,
            paddingBottom: 90,
          }}
          renderItem={({ item }) => {
            const isSelected = selectedBarberId === item.id;
            const isSpecial = item.isSpecial;

            return (
              <Pressable
                onPress={() => setSelectedBarberId(item.id)}
                className={`flex-row items-center justify-between rounded-2xl bg-white p-4 shadow-sm border ${
                  isSelected ? 'border-amber-600' : 'border-zinc-100'
                }`}
              >
                <View className="flex-row items-center gap-3">
                  {/* Avatar + indicador online */}
                  <View className="relative">
                    <View className="h-12 w-12 items-center justify-center rounded-full bg-zinc-200">
                      {isSpecial ? (
                        <Zap size={20} color="#d97706" />
                      ) : (
                        <Text className="text-base font-semibold text-zinc-700">
                          {item.name.charAt(0)}
                        </Text>
                      )}
                    </View>
                    {!isSpecial && (
                      <View className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
                    )}
                  </View>

                  <View className="gap-1">
                    <View className="flex-row items-center gap-1.5">
                      {isSpecial && (
                        <Text className="text-[10px] font-semibold uppercase text-amber-600">
                          RÁPIDO
                        </Text>
                      )}
                      <Text className="text-sm font-semibold text-zinc-900">
                        {item.name}
                      </Text>
                    </View>
                    <Text className="text-xs text-zinc-500">
                      {item.specialty}
                    </Text>
                    {!isSpecial && (
                      <View className="flex-row items-center gap-1">
                        <Text className="text-xs">⭐</Text>
                        <Text className="text-xs text-zinc-600">
                          {item.rating}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <View className="items-end gap-1">
                  {!isSpecial && (
                    <View className="flex-row items-center gap-1">
                      <User size={14} color="#a1a1aa" />
                      <Text className="text-[10px] text-zinc-500">
                        {item.isAvailable ? 'Disponível' : 'Ocupado'}
                      </Text>
                    </View>
                  )}
                  <ChevronRight size={18} color="#a1a1aa" />
                </View>
              </Pressable>
            );
          }}
        />

        {/* Botão de ação */}
        <View className="px-6 pb-6 pt-2 bg-zinc-50">
          <TouchableOpacity
            activeOpacity={selectedBarberId ? 0.9 : 1}
            disabled={!selectedBarberId}
            onPress={handleContinue}
            className={`items-center justify-center rounded-full py-3.5 ${
              selectedBarberId ? 'bg-amber-600' : 'bg-zinc-300'
            }`}
          >
            <Text
              className={`text-sm font-semibold ${
                selectedBarberId ? 'text-white' : 'text-zinc-500'
              }`}
            >
              Ver Horários Disponíveis
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

