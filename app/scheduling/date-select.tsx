import { useProfessionals } from '@/hooks/useProfessionals';
import { useSettings } from '@/hooks/useSettings';
import { db } from '@/lib/firebase';
import { BlurView } from 'expo-blur';
import { router, useLocalSearchParams } from 'expo-router';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CalendarDays, Clock } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function getDayOfWeek(label: string): number {
  switch (label) {
    case "DOM": return 0;
    case "SEG": return 1;
    case "TER": return 2;
    case "QUA": return 3;
    case "QUI": return 4;
    case "SEX": return 5;
    case "SAB": return 6;
    default: return 0;
  }
}

type DayOption = {
  key: string;
  label: string;
  dayNumber: number;
  date: Date;
};

function buildNextDays(count: number): DayOption[] {
  const weekDays = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SAB'];

  return Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);

    return {
      key: date.toISOString(),
      label: weekDays[date.getDay()],
      dayNumber: date.getDate(),
      date,
    };
  });
}

type TimeSlot = {
  hour: string;
  isAvailable: boolean;
};

export default function DateSelectScreen() {
  const { userId, userName, barberId, barberName, serviceId, serviceName, price } = useLocalSearchParams<{
    userId: string;
    userName: string;
    barberId: string;
    barberName: string;
    serviceId: string;
    serviceName: string;
    price: string;
  }>();

  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const { getAvailability, loading: loadingProfessionals } = useProfessionals();
  const { settings } = useSettings();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const days = useMemo(() => buildNextDays(14), []);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  const selectedDay = days[selectedDayIndex];
  const canConfirm = !!selectedDay && !!selectedSlot;

  const summaryService = serviceName || 'Serviço selecionado';
  const summaryBarber = barberName || 'Barbeiro';

  useEffect(() => {
    if (!selectedDay || !barberId || loadingProfessionals || !settings) return;

    async function loadSlots() {
      try {
        setLoadingSlots(true);

        const year = selectedDay.date.getFullYear();
        const month = String(selectedDay.date.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDay.date.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;

        const data = await getAvailability(
          barberId,
          dateString,
          getDayOfWeek(selectedDay.label),
        );

        let result = data || [];

        const dayKeys: Record<string, string> = {
          'SEG': 'segunda', 'TER': 'terca', 'QUA': 'quarta',
          'QUI': 'quinta', 'SEX': 'sexta', 'SAB': 'sabado', 'DOM': 'domingo'
        };

        const shopDayConfig = settings?.openingHours?.[dayKeys[selectedDay.label]];

        if (!shopDayConfig || !shopDayConfig.active) {
          setSlots([]);
          return;
        }

        // FILTRAGEM POR INTERSEÇÃO (Horário Loja)
        result = result.filter(slot => {
          // Converte "08:30" em número para comparação fácil (ex: 830)
          const slotValue = parseInt(slot.hour.replace(':', ''), 10);
          const shopOpenValue = parseInt(shopDayConfig.open.replace(':', ''), 10);
          const shopCloseValue = parseInt(shopDayConfig.close.replace(':', ''), 10);

          return slotValue >= shopOpenValue && slotValue < shopCloseValue;
        });

        // Se o dia selecionado for hoje, filtra horários passados
        const now = new Date();
        const isToday =
          selectedDay.date.getFullYear() === now.getFullYear() &&
          selectedDay.date.getMonth() === now.getMonth() &&
          selectedDay.date.getDate() === now.getDate();

        if (isToday) {
          const currentMinutes = now.getHours() * 60 + now.getMinutes();

          result = result.filter((slot) => {
            const [h, m] = slot.hour.split(':').map(Number);
            const slotMinutes = h * 60 + (isNaN(m) ? 0 : m);
            return slotMinutes > currentMinutes;
          });
        }

        setSlots(result);
      } catch (err) {
        console.error("Erro ao carregar slots:", err);
      } finally {
        setLoadingSlots(false);
      }
    }

    loadSlots();
  }, [selectedDay, barberId, loadingProfessionals]);

  const handleConfirm = async () => {
    if (!canConfirm) return;

    try {
      setIsSubmitting(true);

      const appointmentsRef = collection(db, "appointments");

      await addDoc(appointmentsRef, {
        professionalId: barberId,
        userId: userId,
        serviceId: serviceId,
        professionalName: barberName,
        userName,
        serviceName,
        date: `${selectedDay.date.getFullYear()}-${String(selectedDay.date.getMonth() + 1).padStart(2, '0')}-${String(selectedDay.dayNumber).padStart(2, '0')}`,
        hour: selectedSlot.hour,
        price: Number(price),
        status: "scheduled",
        createdAt: serverTimestamp(),
      });

      setIsConfirmVisible(true);
    } catch (err) {
      console.error("Erro ao agendar:", err);
      Alert.alert("Erro", "Não foi possível agendar um horário.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFechar = () => {
    setIsConfirmVisible(false);

    router.replace("/(tabs)");
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-50">
      <View className="flex-1">
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingTop: 16,
            paddingBottom: 140,
            gap: 24,
          }}
          showsVerticalScrollIndicator={false}
        >
          {/* Seletor de data */}
          <View className="gap-3">
            <View className="flex-row items-center gap-2">
              <CalendarDays size={18} color="#d97706" />
              <View>
                <Text className="text-sm font-semibold text-zinc-900">
                  Selecione a data
                </Text>
                <Text className="text-[11px] text-zinc-500">
                  Próximos 14 dias disponíveis para agendamento.
                </Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
            >
              {days.map((day, index) => {
                const isSelected = index === selectedDayIndex;

                return (
                  <TouchableOpacity
                    key={day.key}
                    activeOpacity={0.9}
                    onPress={() => setSelectedDayIndex(index)}
                    className={`w-16 items-center justify-center rounded-2xl border px-2 py-2 ${isSelected
                      ? 'border-amber-600 bg-amber-600'
                      : 'border-zinc-200 bg-white'
                      }`}
                  >
                    <Text
                      className={`text-[11px] font-semibold ${isSelected ? 'text-white' : 'text-zinc-500'
                        }`}
                    >
                      {day.label}
                    </Text>
                    <Text
                      className={`text-base font-semibold ${isSelected ? 'text-white' : 'text-zinc-900'
                        }`}
                    >
                      {day.dayNumber}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Grade de horários */}
          <View className="gap-3">
            <View className="flex-row items-center gap-2">
              <Clock size={18} color="#d97706" />
              <Text className="text-sm font-semibold text-zinc-900">
                Horários disponíveis
              </Text>
            </View>

            <View className="flex-row flex-wrap gap-3">
              {loadingSlots ? (
                <View className="w-full py-10 items-center justify-center">
                  <ActivityIndicator color="#d97706" />
                  <Text className="text-zinc-500 text-xs mt-2">Buscando horários...</Text>
                </View>
              ) : slots.length > 0 ?
                slots.map((slot, index) => {
                  const isBusy = !slot.isAvailable;
                  const isSelected = selectedSlot === slot;

                  return (
                    <TouchableOpacity
                      key={slot.hour}
                      activeOpacity={isBusy ? 1 : 0.9}
                      disabled={isBusy}
                      onPress={() => setSelectedSlot(slot)}
                      className={`basis-[31%] items-center justify-center rounded-2xl border px-2 py-2 ${isBusy
                        ? 'border-zinc-200 bg-zinc-100 opacity-30'
                        : isSelected
                          ? 'border-amber-600 bg-amber-50'
                          : 'border-zinc-200 bg-white'
                        }`}
                    >
                      <Text
                        className={`text-xs font-medium ${isBusy
                          ? 'text-zinc-400'
                          : isSelected
                            ? 'text-amber-700'
                            : 'text-zinc-800'
                          }`}
                      >
                        {slot.hour}
                      </Text>
                    </TouchableOpacity>
                  );
                })
                :
                <View>
                  <Text>Nenhum horário disponível.</Text>
                </View>
              }
            </View>
          </View>
        </ScrollView>

        {/* Resumo e ação */}
        <View className="px-6 pb-6 pt-3 bg-white/95 border-t border-zinc-100">
          <View className="mb-3 rounded-2xl border border-zinc-100 bg-white p-3 shadow-sm">
            <Text className="text-xs text-zinc-500">Resumo do agendamento</Text>
            <Text className="mt-1 text-sm font-semibold text-zinc-900">
              {summaryService} com {summaryBarber}
            </Text>
            {selectedDay && selectedSlot && (
              <Text className="mt-1 text-[11px] text-zinc-500">
                {selectedDay.label}, dia {String(selectedDay.dayNumber).padStart(2, '0')} às {selectedSlot.hour}
              </Text>
            )}
          </View>

          <TouchableOpacity
            activeOpacity={canConfirm ? 0.9 : 1}
            disabled={!canConfirm || isSubmitting}
            onPress={handleConfirm}
            className={`items-center justify-center rounded-full py-3.5 ${canConfirm ? 'bg-amber-600' : 'bg-zinc-300'
              }`}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text
                className={`text-sm font-semibold ${canConfirm ? 'text-white' : 'text-zinc-500'
                  }`}
              >
                Confirmar Agendamento
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Bottom Sheet de confirmação */}
      <Modal
        visible={isConfirmVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsConfirmVisible(false)}
      >
        <BlurView
          intensity={40}
          tint="light"
          className="flex-1 bg-black/10"
        >
          <View className="flex-1 justify-end">
            <View className="rounded-t-[40px] bg-white/90 px-6 pt-4 pb-8">
              <View className="mb-4 items-center">
                <View className="h-1 w-12 rounded-full bg-zinc-300" />
              </View>

              <Text className="mb-1 text-lg font-semibold text-zinc-900">
                Agendamento confirmado
              </Text>
              <Text className="mb-4 text-xs text-zinc-500">
                Seu horário foi reservado com sucesso. Você poderá ver mais
                detalhes na sua área de agendamentos.
              </Text>

              <View className="mb-4 rounded-2xl border border-zinc-100 bg-white p-3">
                <Text className="text-xs text-zinc-500">Resumo</Text>
                <Text className="mt-1 text-sm font-semibold text-zinc-900">
                  {summaryService} com {summaryBarber}
                </Text>
                {selectedDay && selectedSlot && (
                  <Text className="mt-1 text-[11px] text-zinc-500">
                    {selectedDay.label}, dia {String(selectedDay.dayNumber).padStart(2, '0')} às{' '}
                    {selectedSlot.hour}
                  </Text>
                )}
              </View>

              <TouchableOpacity
                activeOpacity={0.9}
                className="items-center justify-center rounded-full bg-amber-600 py-3"
                onPress={handleFechar}
              >
                <Text className="text-sm font-semibold text-white">
                  Fechar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </Modal>
    </SafeAreaView>
  );
}

