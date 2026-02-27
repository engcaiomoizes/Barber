import FidelityCard from '@/components/FidelityCard';
import { useAuth } from '@/context/AuthContext';
import { useAppointments } from '@/hooks/useAppointments';
import { useProfessionals } from '@/hooks/useProfessionals';
import { useServices } from '@/hooks/useServices';
import { useSettings } from '@/hooks/useSettings';
import { useUserProfile } from '@/hooks/useUserProfile';
import { useUsers } from '@/hooks/useUsers';
import { getOptimizedUrl } from '@/lib/cloudinary';
import { db } from '@/lib/firebase';
import { formatAppointmentDate, formatCurrency } from '@/lib/utils';
import { BlurView } from 'expo-blur';
import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { router } from 'expo-router';
import { deleteDoc, doc } from 'firebase/firestore';
import {
  Bell,
  CalendarDays,
  Droplets,
  Facebook,
  Flame,
  Gem,
  Instagram,
  Package,
  Plus,
  Scissors,
  Sparkles,
  Zap
} from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Alert, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const ICON_OPTIONS = [
  { icon: Scissors, name: "Scissors" },
  { icon: Sparkles, name: "Sparkles" },
  { icon: Droplets, name: "Droplets" },
  { icon: Zap, name: "Zap" },
  { icon: Package, name: "Package" },
  { icon: Flame, name: "Flame" },
  { icon: Gem, name: "Gem" },
];

export default function HomeScreen() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { isAdmin, user } = useAuth();
  const { userProfile } = useUserProfile();

  const { appointments } = useAppointments(user?.uid, undefined, "scheduled");
  const { professionals } = useProfessionals();
  const { services } = useServices(4, undefined, true);
  const { users } = useUsers(4);
  const { settings } = useSettings();

  const [modalVisible, setModalVisible] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  let appointment = null;

  if (appointments.length > 0) appointment = appointments[0];

  const firstName =
    userProfile?.nome?.trim().split(' ')[0] || 'Barbeiro';
  const fidelityPoints = userProfile?.pontos_fidelidade ?? 0;

  const handleNew = () => {
    if (!isAdmin)
      router.push({
        pathname: '/scheduling/services',
        params: { userId: user?.uid, userName: userProfile?.nome },
      });
    else
      router.push("/professionals/new-professional");
  };

  const handleCancel = async () => {
    if (!appointment) return;

    try {
      setIsCancelling(true);

      const docRef = doc(db, "appointments", appointment.id);
      await deleteDoc(docRef);

      setModalVisible(false); // Modal da confirmação
      setIsModalVisible(false); // Modal de Detalhes
      Alert.alert("Sucesso", "Agendamento cancelado com sucesso!");
    } catch (err) {
      console.error("Erro ao cancelar agendamento:", err);
      Alert.alert("Erro", "Não foi possível cancelar o agendamento.");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleOpenSocial = async (url: string) => {
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Erro", "Não foi possível abrir o link: " + url);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-50">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingVertical: 16,
          gap: 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-sm text-zinc-500">Bem-vindo de volta</Text>
            <Text className="text-2xl font-semibold text-zinc-900">
              Olá, {firstName}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.8}
            className="h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm"
          >
            <Bell size={22} color="#0f172a" />
          </TouchableOpacity>
        </View>

        {/* Card de Agendamento */}
        <View className="gap-3">
          <View className="flex-1 items-end">
            <Text className="text-xs font-medium text-amber-600" onPress={() => router.push({
              pathname: "/scheduling/schedules",
              params: {
                isAdmin: isAdmin ? "true" : "false",
                userId: user?.uid,
              }
            })}>
              Ver histórico
            </Text>
          </View>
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
                  onPress={!isAdmin ? () => setIsModalVisible(true) : () => router.push({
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
        </View>

        {!isAdmin && <FidelityCard currentPoints={fidelityPoints} />}

        {/* Grid de Serviços */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-zinc-900">
              {isAdmin ? "Serviços disponíveis" : "O que vamos fazer hoje?"}
            </Text>
            <Text className="text-xs font-medium text-amber-600" onPress={() => router.push("/services/services")}>
              Ver todos
            </Text>
          </View>

          <View className="flex-row flex-wrap justify-between gap-y-3">
            {services.map((service) => {
              const iconOption = ICON_OPTIONS.find(i => i.name === service.icon);
              const IconComponent = iconOption ? iconOption.icon : Scissors;

              return (
                <TouchableOpacity
                  key={service.id}
                  activeOpacity={0.85}
                  className="w-[48%] rounded-3xl bg-white p-4 shadow-sm border border-zinc-100"
                  onPress={!isAdmin ?
                    () => router.push({
                      pathname: "/scheduling/barber-select",
                      params: {
                        userId: userProfile?.uid,
                        userName: userProfile?.nome,
                        serviceId: service.id,
                        serviceName: service.name,
                      }
                    })
                    :
                    () => router.push({
                      pathname: "/services/[id]",
                      params: { id: service.id }
                    })
                  }
                >
                  <View className="mb-3 h-9 w-9 items-center justify-center rounded-2xl bg-amber-50">
                    <IconComponent size={20} color="#d97706" />
                  </View>
                  <Text className="text-sm font-semibold text-zinc-900">
                    {service.name}
                  </Text>
                  {
                    !isAdmin &&
                    <Text className="mt-1 text-xs text-amber-600">
                      Agendar rápido
                    </Text>
                  }
                </TouchableOpacity>
              )
            })}
          </View>

          {
            isAdmin &&
            <View>
              <TouchableOpacity
                className="flex-1 flex-row gap-1.5 items-center justify-center rounded-full py-2 shadow-sm bg-[#d97706]"
                activeOpacity={0.8}
                onPress={() => router.push("/services/new-service")}
              >
                <Plus color="#ffffff" size={18} />
                <Text className="text-sm font-semibold text-white">Cadastrar Serviço</Text>
              </TouchableOpacity>
            </View>
          }
        </View>

        {/* Lista de Barbeiros */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-zinc-900">
              Nossos barbeiros
            </Text>
            <Text className="text-xs font-medium text-amber-600" onPress={() => router.push("/professionals/professionals")}>
              Ver todos
            </Text>
          </View>

          <View className="gap-3">
            {
              professionals.length > 0 ?
                professionals.map((barber) => (
                  <TouchableOpacity
                    key={barber.id}
                    activeOpacity={0.9}
                    className="flex-row items-center gap-4 rounded-3xl bg-white p-4 shadow-sm border border-zinc-100"
                    onPress={() => router.push({
                      pathname: "/professionals/[id]",
                      params: { id: barber.id },
                    })}
                  >
                    {/* Foto placeholder */}
                    {!barber.photoURL ? (
                      <View className="h-14 w-14 items-center justify-center rounded-full bg-zinc-200">
                        <Text className="text-base font-semibold text-zinc-700">
                          {barber.name.charAt(0)}
                        </Text>
                      </View>
                    ) : (
                      <View className='w-14 h-14'>
                        <Image
                          source={getOptimizedUrl(barber.photoURL)}
                          placeholder="|rF?hV%2WCj[ayj[a|j[ayofayayj[ayj[ayayj["
                          contentFit="cover"
                          transition={500}
                          style={{ width: "100%", height: "100%" }}
                        />
                      </View>
                    )}

                    <View className="flex-1">
                      <Text className="text-sm font-semibold text-zinc-900">
                        {barber.name}
                      </Text>
                      <Text className="mt-0.5 text-xs text-zinc-500">
                        {barber.specialty}
                      </Text>
                      <Text className="mt-1 text-xs font-medium text-amber-600">
                        Ver agenda
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
                :
                <View className="flex-row items-center justify-center rounded-3xl bg-white p-4 shadow-sm border border-zinc-100">
                  <Text className="text-sm font-medium">Nenhum profissional encontrado.</Text>
                </View>
            }
          </View>

          {
            isAdmin &&
            <View>
              <TouchableOpacity
                className="flex-1 flex-row gap-1.5 items-center justify-center rounded-full py-2 shadow-sm bg-[#d97706]"
                activeOpacity={0.8}
                onPress={() => router.push("/professionals/new-professional")}
              >
                <Plus color="#ffffff" size={18} />
                <Text className="text-sm font-semibold text-white">Cadastrar Profissional</Text>
              </TouchableOpacity>
            </View>
          }
        </View>

        {/* Últimos Clientes cadastrados */}
        {isAdmin && (
          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-semibold text-zinc-900">
                Últimos Clientes cadastrados
              </Text>
              <Text className="text-xs font-medium text-amber-600">
                Ver todos
              </Text>
            </View>
            <View className="flex-row flex-wrap justify-between gap-y-3">
              {users.map((user) => (
                <TouchableOpacity
                  key={user.uid}
                  activeOpacity={0.85}
                  className="w-[48%] rounded-3xl bg-white p-4 shadow-sm border border-zinc-100 items-center"
                >
                  {!user.photoURL ? (
                    <View className="h-14 w-14 mb-3 items-center justify-center rounded-full bg-zinc-200">
                      <Text className="text-base font-semibold text-zinc-700">
                        {user.nome.charAt(0)}
                      </Text>
                    </View>
                  ) : (
                    <View className='w-14 h-14 mb-3'>
                      <Image
                        source={getOptimizedUrl(user.photoURL)}
                        placeholder="|rF?hV%2WCj[ayj[a|j[ayofayayj[ayj[ayayj["
                        contentFit="cover"
                        transition={500}
                        style={{ width: "100%", height: "100%" }}
                      />
                    </View>
                  )}
                  <Text className="text-sm font-semibold text-zinc-900">
                    {user.nome}
                  </Text>
                  {
                    !isAdmin &&
                    <Text className="mt-1 text-xs text-amber-600">
                      Agendar rápido
                    </Text>
                  }
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Redes Sociais */}
        <View className="gap-3 items-center">
          <Text className="text-xs font-semibold">Nossas Redes Sociais</Text>
          <View className="flex-row gap-4 items-center justify-center">
            <TouchableOpacity
              className="flex-row items-center gap-2 bg-pink-600 px-4 py-2 rounded-xl"
              activeOpacity={0.8}
              onPress={() => handleOpenSocial(`https://instagram.com/${settings?.instagram}`)}
            >
              <Instagram color="white" size={20} />
              <Text className="text-white font-bold">Instagram</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row items-center gap-2 bg-blue-600 px-4 py-2 rounded-xl"
              activeOpacity={0.8}
              onPress={() => handleOpenSocial(`https://facebook.com/${settings?.facebook}`)}
            >
              <Facebook color="white" size={20} />
              <Text className="text-white font-bold">Facebook</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Botão flutuante de agendamento */}
      {
        !isAdmin &&
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleNew}
          className="absolute bottom-6 right-6 h-16 w-16 items-center justify-center rounded-full bg-amber-600 shadow-xl z-10"
          style={{ elevation: 8 }}
        >
          <Plus size={28} color="#ffffff" />
        </TouchableOpacity>
      }

      {
        appointment &&
        <Modal
          visible={isModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setIsModalVisible(false)}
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

                <Text className="mb-4 text-lg font-semibold text-zinc-900">
                  Detalhes do Agendamento
                </Text>

                <View className="gap-3">
                  <DetailRow label="Serviço" value={appointment.serviceName} />
                  <DetailRow label="Profissional" value={appointment.professionalName} />
                  {
                    isAdmin &&
                    <DetailRow label="Cliente" value={appointment.userName} />
                  }
                  <DetailRow label="Data" value={formatAppointmentDate(appointment.date)} />
                  <DetailRow label="Horário" value={appointment.hour} />
                  <DetailRow label="Valor" value={formatCurrency(appointment.price)} />
                </View>

                <View className="mt-6 gap-3">
                  <TouchableOpacity
                    activeOpacity={0.9}
                    className="items-center justify-center rounded-full border border-red-200 bg-red-50 py-3"
                    onPress={() => setModalVisible(true)}
                  >
                    <Text className="text-sm font-semibold text-red-500">
                      Cancelar Agendamento
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.9}
                    className="items-center justify-center rounded-full bg-zinc-900 py-3"
                    onPress={() => setIsModalVisible(false)}
                  >
                    <Text className="text-sm font-semibold text-white">
                      Fechar
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </BlurView>

          <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
          >
            <View className="flex-1 items-center justify-center bg-black/50 px-6">
              <View className="w-full rounded-3xl bg-white p-6 shadow-xl">
                <Text className="text-center text-lg font-semibold text-zinc-900">
                  Confirmar Cancelamento
                </Text>
                <Text className="mt-2 text-center text-sm text-zinc-500">
                  Tem certeza que deseja cancelar este agendamento? Esta ação não pode ser desfeita.
                </Text>

                <View className="mt-6 flex-row gap-3">
                  <TouchableOpacity
                    onPress={() => setModalVisible(false)}
                    className="flex-1 items-center justify-center rounded-xl bg-zinc-100 py-3"
                  >
                    <Text className="font-medium text-zinc-600">Não</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleCancel}
                    disabled={isCancelling}
                    className="flex-1 items-center justify-center rounded-xl bg-red-500 py-3"
                  >
                    {isCancelling ? (
                      <ActivityIndicator color="white" size="small" />
                    ) : (
                      <Text className="font-medium text-white">Sim</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

            </View>
          </Modal>

        </Modal>
      }
    </SafeAreaView>
  );
}

type DetailRowProps = {
  label: string;
  value: string;
};

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className="text-xs text-zinc-500">{label}</Text>
      <Text className="text-sm font-medium text-zinc-900">{value}</Text>
    </View>
  );
}
