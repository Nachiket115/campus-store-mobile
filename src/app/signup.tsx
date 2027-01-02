import { useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useRef, useState } from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';
import {
  validateAuthForm,
  type AuthErrors,
  type AuthFields,
  type AuthMode,
} from '@/utils/validateAuthForm';

const emptyFields: AuthFields = { fullName: '', email: '', password: '', confirmPassword: '' };

const modes: { value: AuthMode; label: string }[] = [
  { value: 'signup', label: 'Sign Up' },
  { value: 'signin', label: 'Sign In' },
];

export default function SignupScreen() {
  const router = useRouter();
  const headerHeight = useHeaderHeight();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [fields, setFields] = useState(emptyFields);
  const latestFields = useRef(emptyFields);
  const [errors, setErrors] = useState<AuthErrors>({});
  const [message, setMessage] = useState('');

  const isSignup = mode === 'signup';

  const updateFields = (changes: Partial<AuthFields>) => {
    latestFields.current = { ...latestFields.current, ...changes };
    setFields(latestFields.current);
  };

  const changeField = (name: keyof AuthFields, value: string) => {
    updateFields({ [name]: value });
    setErrors((prev) => ({ ...prev, [name]: undefined }));
    setMessage('');
  };

  const changeMode = (nextMode: AuthMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    updateFields({ password: '', confirmPassword: '' });
    setErrors({});
    setMessage('');
  };

  const handleSubmit = () => {
    const nextErrors = validateAuthForm(mode, latestFields.current);
    const errorTexts = Object.values(nextErrors);
    const nextMessage =
      errorTexts.length === 0
        ? 'The form is valid. Accounts are not connected yet, so you are not signed in.'
        : '';

    setErrors(nextErrors);
    setMessage(nextMessage);
    AccessibilityInfo.announceForAccessibility(nextMessage || errorTexts.join(' '));
  };

  return (
    <SafeAreaView style={styles.screen} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior="padding"
        keyboardVerticalOffset={headerHeight}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.modes}>
            {modes.map(({ value, label }) => (
              <Pressable
                key={value}
                style={[styles.mode, mode === value && styles.modeSelected]}
                onPress={() => changeMode(value)}
                accessibilityRole="tab"
                accessibilityState={{ selected: mode === value }}>
                <Text style={styles.modeText}>{label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.title}>{isSignup ? 'Create your account' : 'Welcome back'}</Text>

          {isSignup && (
            <FormField
              label="Full name"
              error={errors.fullName}
              value={fields.fullName}
              onChangeText={(value) => changeField('fullName', value)}
              autoCapitalize="words"
              autoComplete="name"
            />
          )}

          <FormField
            label="Email"
            error={errors.email}
            value={fields.email}
            onChangeText={(value) => changeField('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
          />

          <FormField
            key={mode}
            label="Password"
            hint={isSignup ? 'At least 8 characters' : undefined}
            error={errors.password}
            value={fields.password}
            onChangeText={(value) => changeField('password', value)}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            onSubmitEditing={isSignup ? undefined : handleSubmit}
          />

          {isSignup && (
            <FormField
              label="Confirm password"
              error={errors.confirmPassword}
              value={fields.confirmPassword}
              onChangeText={(value) => changeField('confirmPassword', value)}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              onSubmitEditing={handleSubmit}
            />
          )}

          {!!message && <Text style={styles.message}>{message}</Text>}

          <Pressable
            style={({ pressed }) => [styles.submit, pressed && styles.pressed]}
            onPress={handleSubmit}
            accessibilityRole="button">
            <Text style={styles.submitText}>{isSignup ? 'Create Account' : 'Sign In'}</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
            onPress={() => router.dismissTo('/')}
            accessibilityRole="button">
            <Text style={styles.backText}>Back to shop</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

type FormFieldProps = TextInputProps & { label: string; hint?: string; error?: string };

function FormField({ label, hint, error, ...inputProps }: FormFieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, !!error && styles.inputError]}
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        {...inputProps}
      />
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        !!hint && <Text style={styles.hint}>{hint}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  modes: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.sheet,
  },
  mode: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  modeSelected: {
    backgroundColor: colors.highlighter,
  },
  modeText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.ink,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.pencil,
    backgroundColor: colors.sheet,
    fontSize: 16,
    color: colors.ink,
  },
  inputError: {
    borderWidth: 2,
    borderColor: colors.redPen,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.redPen,
  },
  hint: {
    fontSize: 14,
    color: colors.pencil,
  },
  message: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.sheet,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  submit: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.highlighter,
  },
  submitText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.ink,
  },
  back: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 15,
    fontWeight: '700',
    textDecorationLine: 'underline',
    color: colors.ink,
  },
  pressed: {
    opacity: 0.7,
  },
});
