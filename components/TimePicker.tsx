import { Clock } from "lucide-react-native";
import { useMemo, useState } from "react";
import { FlatList, Modal, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";

interface Props {
    label?: string;
    selectedTime: string;
    onTimeChange: (time: string) => void;
}

export function TimePicker({
    label,
    selectedTime,
    onTimeChange,
}: Props) {
    const [modalVisible, setModalVisible] = useState(false);

    const [tempHour, setTempHour] = useState<string | null>(null);
    const [tempMinute, setTempMinute] = useState<string | null>(null);

    const canConfirm = tempHour !== null && tempMinute !== null;

    const hours = useMemo(() => Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')), []);
    const minutes = useMemo(() => ['00', '15', '30', '45'], []);

    const handleOpen = () => {
        // Ao abrir, podemos pré-selecionar o que já estava salvo ou começar limpo
        const [h, m] = selectedTime.split(':');
        setTempHour(h);
        setTempMinute(m);
        setModalVisible(true);
    };

    const handleConfirm = () => {
        if (canConfirm) {
            onTimeChange(`${tempHour}:${tempMinute}`);
            setModalVisible(false);
        }
    };

    return (
        <View className="gap-2 flex-1">
            {
                label &&
                <Text className="text-sm font-medium text-zinc-700">{label}</Text>
            }

            <TouchableOpacity
                activeOpacity={0.7}
                className="flex-row items-center justify-between rounded-2xl border border-zinc-200 bg-white px-4 py-3.5 shadow-sm"
                onPress={() => setModalVisible(true)}
            >
                <View className="flex-row items-center gap-3">
                    <Clock size={18} color="#d97706" />
                    <Text className="text-sm text-zinc-900">{selectedTime}</Text>
                </View>
            </TouchableOpacity>

            <Modal
                visible={modalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View className="flex-1 justify-end bg-black/40">
                        <TouchableWithoutFeedback>
                            <View className="rounded-t-[32px] bg-white p-6 pb-10 h-[50%]">
                                <View className="mb-6 flex-row items-center justify-between">
                                    <Text className="text-lg font-bold text-zinc-900">Horário</Text>
                                    <TouchableOpacity
                                        onPress={handleConfirm}
                                        disabled={!canConfirm}
                                        className={`px-4 py-2 rounded-full ${canConfirm ? 'bg-amber-600' : 'bg-zinc-100'}`}
                                    >
                                        <Text className={`text-sm font-bold ${canConfirm ? 'text-white' : 'text-zinc-400'}`}>Confirmar</Text>
                                    </TouchableOpacity>
                                </View>

                                <View className="flex-1 flex-row gap-4">
                                    {/* Coluna de Horas */}
                                    <View className="flex-1">
                                        <Text className="text-center text-xs text-zinc-400 mb-2 uppercase font-bold">Hora</Text>
                                        <FlatList
                                            data={hours}
                                            keyExtractor={(item) => item}
                                            showsVerticalScrollIndicator={false}
                                            renderItem={({ item }) => (
                                                <TouchableOpacity
                                                    onPress={() => setTempHour(item)}
                                                    className={`py-3 items-center rounded-xl mb-1 ${item === tempHour ? 'bg-amber-50' : ''}`}
                                                >
                                                    <Text className={`text-lg ${item === tempHour ? 'font-bold text-amber-600' : 'text-zinc-500'}`}>
                                                        {item}
                                                    </Text>
                                                </TouchableOpacity>
                                            )}
                                        />
                                    </View>

                                    <Text className="text-2xl text-zinc-300 self-center mb-6">:</Text>

                                    {/* Coluna de Minutos */}
                                    <View className="flex-1">
                                        <Text className="text-center text-xs text-zinc-400 mb-2 uppercase font-bold">Minuto</Text>
                                        <FlatList
                                            data={minutes}
                                            keyExtractor={(item) => item}
                                            showsVerticalScrollIndicator={false}
                                            renderItem={({ item }) => (
                                                <TouchableOpacity
                                                    onPress={() => setTempMinute(item)}
                                                    className={`py-3 items-center rounded-xl mb-1 ${item === tempMinute ? 'bg-amber-50' : ''}`}
                                                >
                                                    <Text className={`text-lg ${item === tempMinute ? 'font-bold text-amber-600' : 'text-zinc-500'}`}>
                                                        {item}
                                                    </Text>
                                                </TouchableOpacity>
                                            )}
                                        />
                                    </View>
                                </View>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
}