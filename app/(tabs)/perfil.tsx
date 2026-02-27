import { useUserProfile } from '@/hooks/useUserProfile';
import { getOptimizedUrl, uploadToCloudinary } from '@/lib/cloudinary';
import { auth, db } from '@/lib/firebase';
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { Mail, MapPin, Phone, Shield, User } from 'lucide-react-native';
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

export default function PerfilScreen() {
  const { userProfile } = useUserProfile();

  const pickImageAsync = async () => {
    if (!userProfile) return;

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      try {
        const res = await uploadToCloudinary(result.assets[0].uri);

        const usersRef = doc(db, "users", userProfile.uid);

        await updateDoc(usersRef, {
          photoURL: res,
        });
      } catch (err) {
        console.error("Erro ao alterar foto de perfil:", err);
        Alert.alert("Erro", "Não foi possível atualizar sua foto de perfil.");
      }
    } else {
      // alert("You did not select any image.");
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
            paddingHorizontal: 24,
            paddingVertical: 24,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="items-center mb-8">
            {/* Foto de perfil placeholder */}
            {!userProfile?.photoURL ? (
              <View className="h-24 w-24 items-center justify-center rounded-full bg-zinc-200">
                <Text className="text-3xl font-semibold text-zinc-700">
                  {userProfile?.nome?.charAt(0) || 'C'}
                </Text>
              </View>
            ) : (
              <View className='w-24 h-24'>
                <Image
                  source={getOptimizedUrl(userProfile.photoURL)}
                  placeholder="|rF?hV%2WCj[ayj[a|j[ayofayayj[ayj[ayayj["
                  contentFit="cover"
                  transition={500}
                  style={{ width: "100%", height: "100%" }}
                />
              </View>
            )}
            <TouchableOpacity activeOpacity={0.8} className="mt-3" onPress={pickImageAsync}>
              <Text className="text-xs font-medium text-amber-600">
                Alterar foto
              </Text>
            </TouchableOpacity>

            <Text className="mt-4 text-lg font-semibold text-zinc-900">
              {userProfile?.nome || 'Nome do usuário'}
            </Text>
            <Text className="mt-1 text-xs text-zinc-500">
              {userProfile?.email || 'email@exemplo.com'}
            </Text>
          </View>

          {/* Formulário de perfil */}
          <View className="gap-4">
            <InputField
              label="Nome Completo"
              placeholder="Seu nome completo"
              Icon={User}
              value={userProfile?.nome}
              editable={false}
            />
            <InputField
              label="Telefone"
              placeholder="(00) 00000-0000"
              keyboardType="phone-pad"
              Icon={Phone}
              value={userProfile?.telefone}
              editable={false}
            />
            <InputField
              label="Endereço"
              placeholder="Rua, número, bairro"
              Icon={MapPin}
            />
            <InputField
              label="E-mail"
              placeholder="seuemail@exemplo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              Icon={Mail}
              value={userProfile?.email}
              editable={false}
            />

            <View className="mt-2">
              <Text className="mb-2 text-xs font-semibold text-zinc-600">
                Alterar Senha
              </Text>
              <InputField
                label="Senha atual"
                placeholder="Digite sua senha atual"
                secureTextEntry
                Icon={Shield}
              />
              <View className="mt-3 gap-4">
                <InputField
                  label="Nova senha"
                  placeholder="Crie uma nova senha"
                  secureTextEntry
                  Icon={Shield}
                />
                <InputField
                  label="Confirmar nova senha"
                  placeholder="Repita a nova senha"
                  secureTextEntry
                  Icon={Shield}
                />
              </View>
            </View>
          </View>

          {/* Botões */}
          <View className="mt-8 gap-4 pb-6">
            <TouchableOpacity activeOpacity={0.8} className="items-center" onPress={() => signOut(auth).then(() => router.replace('/login'))}>
              <Text className="text-xs font-medium text-red-500">
                Sair da Conta
              </Text>
            </TouchableOpacity>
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
  keyboardType?:
  | 'default'
  | 'email-address'
  | 'phone-pad'
  | 'numeric'
  | 'number-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  Icon: typeof User;
  value?: string;
  editable?: boolean;
};

function InputField({
  label,
  placeholder,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'none',
  Icon,
  value,
  editable = true,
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
          editable={editable}
        />
      </View>
    </View>
  );
}
