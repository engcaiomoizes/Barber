import { Scissors } from 'lucide-react-native';
import { Text, View } from 'react-native';

type FidelityCardProps = {
  currentPoints: number;
  totalPoints?: number;
};

export default function FidelityCard({
  currentPoints,
  totalPoints = 10,
}: FidelityCardProps) {
  const clampedPoints = Math.max(0, Math.min(currentPoints, totalPoints));
  const progress = clampedPoints / totalPoints;

  const stamps = Array.from({ length: totalPoints }, (_, index) => {
    const isActive = index < clampedPoints;
    return { id: index + 1, isActive };
  });

  return (
    <View className="rounded-3xl bg-white p-6 shadow-sm border border-zinc-100 gap-5">
      {/* Cabeçalho */}
      <View className="gap-1">
        <Text className="text-base font-semibold text-zinc-900">
          Cartão Fidelidade
        </Text>
        <Text className="text-xs text-zinc-500">
          Faltam apenas {Math.max(totalPoints - clampedPoints, 0)} cortes para
          ganhar um serviço grátis!
        </Text>
      </View>

      {/* Grid de Selos */}
      <View className="gap-3">
        {[0, 1].map((row) => (
          <View
            key={row}
            className="flex-row items-center justify-between"
          >
            {stamps.slice(row * 5, row * 5 + 5).map((stamp) => (
              <View
                key={stamp.id}
                className={`h-10 w-10 items-center justify-center rounded-full border ${
                  stamp.isActive
                    ? 'border-amber-200 bg-amber-100'
                    : 'border-zinc-200 bg-zinc-50'
                }`}
              >
                <Scissors
                  size={18}
                  color={stamp.isActive ? '#d97706' : '#d4d4d8'}
                />
              </View>
            ))}
          </View>
        ))}
      </View>

      {/* Rodapé com progresso */}
      <View className="gap-2">
        <View className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
          <View
            className="h-full rounded-full bg-amber-500"
            style={{ width: `${progress * 100}%` }}
          />
        </View>
        <View className="flex-row items-center justify-between">
          <Text className="text-xs text-zinc-500">
            {clampedPoints}/{totalPoints} concluídos
          </Text>
        </View>
      </View>
    </View>
  );
}

