import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, getFirestore } from 'firebase/firestore';
import { auth } from '@/lib/firebase';
import { router } from 'expo-router';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Lock, Mail, Phone, User } from 'lucide-react-native';

const db = getFirestore();

const registerSchema = z
  .object({
    fullName: z.string().min(3, 'Informe seu nome completo'),
    email: z.string().email('E-mail inválido'),
    phone: z.string().min(10, 'Informe um telefone válido'),
    password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
    confirmPassword: z.string().min(6, 'Confirme a senha'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11);

  if (digits.length <= 2) return digits;
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export default function RegisterScreen() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setIsSubmitting(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password,
      );

      const { uid } = userCredential.user;

      await setDoc(doc(db, 'users', uid), {
        uid,
        nome: data.fullName,
        email: data.email,
        telefone: data.phone,
        pontos_fidelidade: 0,
        criado_em: serverTimestamp(),
      });

      router.replace('/(tabs)');
    } catch (error: any) {
      console.log('Erro ao cadastrar usuário', error);
      let message = 'Não foi possível concluir o cadastro. Tente novamente.';

      if (error?.code === 'auth/email-already-in-use') {
        message = 'Este e-mail já está cadastrado.';
      } else if (error?.code === 'auth/invalid-email') {
        message = 'E-mail inválido.';
      } else if (error?.code === 'auth/weak-password') {
        message = 'A senha é muito fraca. Use pelo menos 6 caracteres.';
      }

      Alert.alert('Erro no cadastro', message);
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
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingVertical: 24,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-1 justify-center gap-8">
            <View className="gap-1">
              <Text className="text-xl font-semibold text-zinc-900">
                Criar conta
              </Text>
              <Text className="text-xs text-zinc-500">
                Preencha seus dados para começar a agendar na barbearia.
              </Text>
            </View>

            <View className="gap-4">
              <Controller
                control={control}
                name="fullName"
                render={({ field: { onChange, value } }) => (
                  <FieldWrapper
                    label="Nome completo"
                    error={errors.fullName?.message}
                    Icon={User}
                  >
                    <TextInput
                      className="flex-1 text-sm text-zinc-900"
                      placeholder="Seu nome"
                      placeholderTextColor="#a1a1aa"
                      value={value}
                      onChangeText={onChange}
                      autoCapitalize="words"
                    />
                  </FieldWrapper>
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, value } }) => (
                  <FieldWrapper
                    label="E-mail"
                    error={errors.email?.message}
                    Icon={Mail}
                  >
                    <TextInput
                      className="flex-1 text-sm text-zinc-900"
                      placeholder="seuemail@exemplo.com"
                      placeholderTextColor="#a1a1aa"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      value={value}
                      onChangeText={onChange}
                    />
                  </FieldWrapper>
                )}
              />

              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, value } }) => (
                  <FieldWrapper
                    label="Telefone"
                    error={errors.phone?.message}
                    Icon={Phone}
                  >
                    <TextInput
                      className="flex-1 text-sm text-zinc-900"
                      placeholder="(00) 00000-0000"
                      placeholderTextColor="#a1a1aa"
                      keyboardType="phone-pad"
                      value={value}
                      onChangeText={(text) => onChange(formatPhone(text))}
                    />
                  </FieldWrapper>
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, value } }) => (
                  <FieldWrapper
                    label="Senha"
                    error={errors.password?.message}
                    Icon={Lock}
                  >
                    <TextInput
                      className="flex-1 text-sm text-zinc-900"
                      placeholder="Mínimo 6 caracteres"
                      placeholderTextColor="#a1a1aa"
                      secureTextEntry
                      value={value}
                      onChangeText={onChange}
                    />
                  </FieldWrapper>
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, value } }) => (
                  <FieldWrapper
                    label="Confirmar senha"
                    error={errors.confirmPassword?.message}
                    Icon={Lock}
                  >
                    <TextInput
                      className="flex-1 text-sm text-zinc-900"
                      placeholder="Repita a senha"
                      placeholderTextColor="#a1a1aa"
                      secureTextEntry
                      value={value}
                      onChangeText={onChange}
                    />
                  </FieldWrapper>
                )}
              />
            </View>

            <View className="gap-3">
              <TouchableOpacity
                activeOpacity={isSubmitting ? 1 : 0.9}
                disabled={isSubmitting}
                onPress={handleSubmit(onSubmit)}
                className={`items-center justify-center rounded-full py-3.5 shadow-sm ${
                  isSubmitting ? 'bg-amber-400' : 'bg-amber-600'
                }`}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text className="text-sm font-semibold text-white">
                    Cadastrar
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                className="items-center"
                onPress={() => router.back()}
              >
                <Text className="text-xs text-zinc-500">
                  Já tem uma conta?{' '}
                  <Text className="font-semibold text-amber-600">
                    Fazer login
                  </Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type FieldWrapperProps = {
  label: string;
  error?: string;
  Icon: typeof User;
  children: React.ReactNode;
};

function FieldWrapper({ label, error, Icon, children }: FieldWrapperProps) {
  const hasError = !!error;

  return (
    <View className="gap-1.5">
      <Text className="text-xs font-medium text-zinc-600">{label}</Text>
      <View
        className={`flex-row items-center gap-2 rounded-2xl border bg-white px-3 py-2.5 ${
          hasError ? 'border-red-400' : 'border-zinc-200'
        }`}
      >
        <Icon size={18} color={hasError ? '#f97373' : '#a1a1aa'} />
        {children}
      </View>
      {hasError && (
        <Text className="text-[11px] text-red-500">
          {error}
        </Text>
      )}
    </View>
  );
}

