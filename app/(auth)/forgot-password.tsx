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
import { useRouter } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';
import { Mail, KeyRound, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react-native';
import { authApi } from '../../services/apiService';

export default function ForgotPassword() {
  const { colors } = useTheme();
  const router = useRouter();
  
  const [step, setStep] = useState(1); // 1: Email, 2: OTP
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    setLoading(true);
    try {
      await authApi.sendResetOTP(email);
      setStep(2);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.email?.[0] || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 6) {
      Alert.alert('Error', 'Please enter the 6-digit code');
      return;
    }
    setLoading(true);
    try {
      const response = await authApi.verifyResetOTP(email, otp);
      const resetToken = response.data.token;
      // Navigate to reset password with the token
      router.push({
        pathname: '/(auth)/reset-password',
        params: { email, token: resetToken }
      });
    } catch (error: any) {
      Alert.alert('Verification Failed', 'Invalid code. Please try again.');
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
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft color={colors.textPrimary} size={24} />
        </TouchableOpacity>

        <View style={styles.header}>
            <View style={[styles.logoContainer, { backgroundColor: colors.primary }]}>
                <ShieldCheck color="#fff" size={32} />
            </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {step === 1 ? 'Recovery Mode' : 'Verification'}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {step === 1 
              ? 'Enter your email to receive a secure recovery code' 
              : 'Enter the 6-digit code sent to your email'}
          </Text>
        </View>

        <View style={styles.form}>
          {step === 1 ? (
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Mail size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                    style={[styles.input, { color: colors.textPrimary }]}
                    placeholder="Email Address"
                    placeholderTextColor={colors.textSecondary}
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />
            </View>
          ) : (
            <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <KeyRound size={20} color={colors.textSecondary} style={styles.inputIcon} />
                <TextInput
                    style={[styles.input, { color: colors.textPrimary, letterSpacing: 8, textAlign: 'center', fontWeight: 'bold' }]}
                    placeholder="000000"
                    placeholderTextColor={colors.textSecondary}
                    value={otp}
                    onChangeText={setOtp}
                    keyboardType="number-pad"
                    maxLength={6}
                />
            </View>
          )}

          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={step === 1 ? handleSendOtp : handleVerifyOtp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.actionButtonText}>
                    {step === 1 ? 'SEND CODE' : 'VERIFY CODE'}
                </Text>
                <ArrowRight size={20} color="#fff" />
              </>
            )}
          </TouchableOpacity>
          
          {step === 2 && (
             <TouchableOpacity onPress={() => setStep(1)} style={styles.retryLink}>
                <Text style={{ color: colors.textSecondary }}>Wrong email? <Text style={{ color: colors.primary, fontWeight: 'bold' }}>Try again</Text></Text>
             </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  backButton: { position: 'absolute', top: 60, left: 24, zIndex: 1 },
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
  retryLink: { alignItems: 'center', marginTop: 8 }
});
