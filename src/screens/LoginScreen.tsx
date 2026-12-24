import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { PrimaryButton } from '../components/PrimaryButton';
import { assertSupabaseConfigured, supabase } from '../services/supabaseClient';
import { type Colors, useStyles } from '../theme';

export function LoginScreen() {
  const styles = useStyles(createStyles);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const signIn = async () => {
    setIsSubmitting(true);

    try {
      assertSupabaseConfigured();

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }
    } catch (error) {
      Alert.alert('Erro ao entrar', error instanceof Error ? error.message : 'Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Vozetiv Capture</Text>
          <Text style={styles.subtitle}>Entre com sua conta do Hub para enviar capturas.</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              onChangeText={setEmail}
              placeholder="voce@email.com"
              placeholderTextColor={styles.subtitle.color}
              style={styles.input}
              value={email}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Senha</Text>
            <TextInput
              autoCapitalize="none"
              onChangeText={setPassword}
              placeholder="Sua senha"
              placeholderTextColor={styles.subtitle.color}
              secureTextEntry
              style={styles.input}
              value={password}
            />
          </View>

          <PrimaryButton
            disabled={isSubmitting || !email.trim() || !password}
            label={isSubmitting ? 'Entrando...' : 'Entrar'}
            onPress={signIn}
          />
          {isSubmitting ? <ActivityIndicator color="#6546F0" /> : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: Colors) =>
  StyleSheet.create({
    safeArea: {
      backgroundColor: colors.page,
      flex: 1,
    },
    container: {
      flex: 1,
      gap: 28,
      justifyContent: 'center',
      padding: 20,
    },
    header: {
      gap: 8,
    },
    title: {
      color: colors.ink,
      fontSize: 36,
      fontWeight: '700',
    },
    subtitle: {
      color: colors.soft,
      fontSize: 16,
      lineHeight: 23,
    },
    form: {
      backgroundColor: colors.block,
      borderRadius: 22,
      gap: 16,
      padding: 16,
    },
    field: {
      gap: 6,
    },
    label: {
      color: colors.soft,
      fontSize: 13,
      fontWeight: '700',
    },
    input: {
      backgroundColor: colors.page,
      borderColor: colors.fieldLine,
      borderRadius: 14,
      borderWidth: 1,
      color: colors.ink,
      fontSize: 16,
      minHeight: 48,
      paddingHorizontal: 12,
    },
  });
