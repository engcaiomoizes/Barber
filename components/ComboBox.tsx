import { Check, ChevronDown } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Modal, Text, TouchableOpacity, TouchableWithoutFeedback, View } from "react-native";

interface Option {
    label: string;
    value: string;
}

interface Props {
    label?: string;
    options: Option[];
    selectedValue: string;
    onValueChange: (value: string) => void;
    placeholder?: string;
}

export function ComboBox({
    label,
    options,
    selectedValue,
    onValueChange,
    placeholder = "Selecione...",
}: Props) {
    const [modalVisible, setModalVisible] = useState(false);

    const selectedOption = options.find(opt => opt.value === selectedValue);

    const handleSelect = (value: string) => {
        onValueChange(value);
        setModalVisible(false);
    };

    return (
        <View className="gap-2 flex-1">
            {
                label &&
                <Text className="text-sm font-medium text-zinc-700">{label}</Text>
            }

            {/* Gatilho do Select */}
            <TouchableOpacity
                activeOpacity={0.7}
                className="flex-row items-center justify-between rounded-2xl border border-zinc-200 bg-white px-4 py-3.5 shadow-sm active:border-amber-500"
                onPress={() => setModalVisible(true)}
            >
                <Text className={`text-sm ${selectedOption ? 'text-zinc-900' : 'text-zinc-400'}`}>
                    {selectedOption ? selectedOption.label : placeholder}
                </Text>
                <ChevronDown size={20} color="#71717a" />
            </TouchableOpacity>

            {/* Modal de Opções */}
            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View className="flex-1 justify-end bg-black/40">
                        <TouchableWithoutFeedback>
                            <View className="rounded-t-[32px] bg-white p-6 pb-10 shadow-xl">
                                <View className="mb-6 flex-row items-center justify-between">
                                    <Text className="text-lg font-bold text-zinc-900">{label || 'Opções'}</Text>
                                    <TouchableOpacity onPress={() => setModalVisible(false)}>
                                        <Text className="text-sm font-semibold text-amber-600">Fechar</Text>
                                    </TouchableOpacity>
                                </View>

                                <FlatList
                                    data={options}
                                    keyExtractor={(item) => item.value}
                                    ItemSeparatorComponent={() => <View className="h-[1px] bg-zinc-100" />}
                                    renderItem={({ item }) => {
                                        const isSelected = item.value === selectedValue;
                                        return (
                                            <TouchableOpacity
                                                onPress={() => handleSelect(item.value)}
                                                className="flex-row items-center justify-between py-4"
                                            >
                                                <Text className={`text-base ${isSelected ? 'font-semibold text-amber-600' : 'text-zinc-700'}`}>
                                                    {item.label}
                                                </Text>
                                                {isSelected && <Check size={20} color="#d97706" />}
                                            </TouchableOpacity>
                                        );
                                    }}
                                />
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
}