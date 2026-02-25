import { useAuth } from '@/context/AuthContext';
import { auth, db } from '@/lib/firebase';
import { router } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Building2, Lock, Mail } from 'lucide-react-native';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ProfileType = 'client' | 'owner';

type FormData = {
  email?: string;
  password?: string;
  accessCode?: string;
};

export default function LoginScreen() {
  const [profile, setProfile] = useState<ProfileType>('client');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signInAdmin } = useAuth();

  const isClient = profile === 'client';

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const onSubmit = async (data: FormData, type: "client" | "admin") => {
    try {
      setIsSubmitting(true);

      if (isClient) {
        if (!data.email || !data.password) return;

        await signInWithEmailAndPassword(auth, data.email, data.password);

        router.replace("/(tabs)");
      } else {
        if (!data.accessCode) return;

        const adminRef = doc(db, "settings", "admin");
        const adminSnap = await getDoc(adminRef);

        if (adminSnap.exists() && adminSnap.data().accessCode === data.accessCode.toUpperCase()) {
          await signInAdmin();
          // await SecureStore.setItemAsync("admin_session", "authenticated");
          // router.replace("/(tabs)");
        } else {
          Alert.alert("Erro", "Código de acesso incorreto.");
        }
      }
    } catch (error) {
      console.log('Erro ao fazer login com Firebase', error);
      Alert.alert("Erro", "Código de acesso incorreto.");
    } finally {
      setIsSubmitting(false);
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
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingVertical: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 items-stretch justify-center gap-10">
            {/* Header visual */}
            <View className="items-center gap-4">
              <View className="h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 shadow-sm">
                <Building2 size={40} color="#d97706" />
              </View>
              <View className="items-center">
                <Text className="text-xs uppercase tracking-[2px] text-amber-600">
                  Barber App
                </Text>
                <Text className="mt-1 text-xl font-semibold text-zinc-900">
                  Bem-vindo à Sua Barbearia
                </Text>
                <Text className="mt-1 text-xs text-zinc-500 text-center px-4">
                  Acesse sua conta para gerenciar agendamentos e ter a melhor
                  experiência na barbearia.
                </Text>
              </View>
            </View>

            {/* Seletor de perfil */}
            <View className="rounded-2xl bg-white p-1 shadow-sm border border-zinc-100 flex-row">
              <ToggleButton
                label="Sou Cliente"
                isActive={isClient}
                onPress={() => setProfile('client')}
              />
              <ToggleButton
                label="Sou Proprietário"
                isActive={!isClient}
                onPress={() => setProfile('owner')}
              />
            </View>

            {/* Formulário */}
            <View className="gap-4">
              {
                isClient ?
                  <>
                    <Controller
                      control={control}
                      name="email"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <InputField
                          label="E-mail"
                          placeholder="seuemail@exemplo.com"
                          keyboardType="email-address"
                          autoCapitalize="none"
                          value={value ?? ''}
                          onChangeText={onChange}
                          Icon={Mail}
                        />
                      )}
                    />

                    <Controller
                      control={control}
                      name="password"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <InputField
                          label="Senha"
                          placeholder="Sua senha"
                          secureTextEntry
                          value={value ?? ''}
                          onChangeText={onChange}
                          Icon={Lock}
                        />
                      )}
                    />
                  </>
                  :
                  <>
                    <Controller
                      control={control}
                      name="accessCode"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <InputField
                          label="Código de acesso"
                          placeholder="Código de acesso"
                          secureTextEntry
                          value={value ?? ''}
                          onChangeText={onChange}
                          Icon={Lock}
                        />
                      )}
                    />
                  </>
              }
              <TouchableOpacity
                activeOpacity={isSubmitting ? 1 : 0.9}
                className={`mt-2 items-center justify-center rounded-full py-3.5 shadow-sm ${isSubmitting ? 'bg-amber-400' : 'bg-amber-600'
                  }`}
                disabled={isSubmitting}
                onPress={handleSubmit((data) => onSubmit(data, isClient ? "client" : "admin"))}
              >
                <Text className="text-sm font-semibold text-white">
                  {isSubmitting
                    ? 'Entrando...'
                    : isClient
                      ? 'Entrar como Cliente'
                      : 'Acessar Painel Admin'}
                </Text>
              </TouchableOpacity>

              {isClient && (
                <View className="mt-3 flex-row items-center justify-between">
                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => router.push('/register')}
                  >
                    <Text className="text-xs font-medium text-amber-600">
                      Criar conta
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity activeOpacity={0.8}>
                    <Text className="text-xs text-zinc-500">
                      Esqueci minha senha
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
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
  keyboardType?: 'default' | 'email-address';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  value: string;
  onChangeText: (text: string) => void;
  Icon: typeof Mail;
};

function InputField({
  label,
  placeholder,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'none',
  value,
  onChangeText,
  Icon,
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
        />
      </View>
    </View>
  );
}

type ToggleButtonProps = {
  label: string;
  isActive: boolean;
  onPress: () => void;
};

function ToggleButton({ label, isActive, onPress }: ToggleButtonProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      className={`flex-1 items-center justify-center rounded-2xl px-3 py-2 ${isActive ? 'bg-amber-600' : 'bg-transparent'
        }`}
    >
      <Text
        className={`text-xs font-semibold ${isActive ? 'text-white' : 'text-zinc-500'
          }`}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

