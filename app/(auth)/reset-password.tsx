import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { Lock, UserPlus, ArrowRight, ShieldCheck } from 'lucide-react-native';
import { authApi } from '../../services/apiService';

export default function ResetPassword() {
  const { colors } = useTheme();
  const router = useRouter();
  const { email, token } = useLocalSearchParams<{ email: string; token: string }>();
  
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!password || !password2) {
      Alert.alert('Error', 'Please fill in both password fields');
      return;
    }
    if (password !== password2) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword({
          email, 
          token, 
          password, 
          password2 
      });
      Alert.alert('Success', 'Password reset successfully! Please login with your new credentials.', [
          { text: 'Login', onPress: () => router.replace('/(auth)/login') }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.password?.[0] || 'Reset failed. Session might have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
            <View style={[styles.logoContainer, { backgroundColor: colors.primary }]}>
                <Lock color="#fff" size={32} />
            </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>New Password</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Create a secure new password for your account
          </Text>
        </View>

        <View style={styles.form}>
           <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Lock size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    placeholder="New Password"
                    placeholderTextColor={colors.textSecondary}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />
            </View>

            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Lock size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    placeholder="Confirm New Password"
                    placeholderTextColor={colors.textSecondary}
                    value={password2}
                    onChangeText={setPassword2}
                    secureTextEntry
                />
            </View>

          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={handleReset}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.actionButtonText}>RESET PASSWORD</Text>
                <ShieldCheck size={20} color="#fff" />
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 40 },
  logoContainer: {
      width: 64, height: 64, borderRadius: 20, 
      justifyContent: 'center', alignItems: 'center', marginBottom: 24,
      elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10
  },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16, textAlign: 'center', paddingHorizontal: 20 },
  form: { gap: 16 },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center', height: 56, 
    borderRadius: 16, borderWidth: 1, paddingHorizontal: 16
  },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16 },
  actionButton: {
    height: 56, borderRadius: 16, flexDirection: 'row', 
    alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 8,
    elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10
  },
  actionButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
});
