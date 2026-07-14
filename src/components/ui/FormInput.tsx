import { useState } from 'react';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { HelperText, TextInput, type TextInputProps } from 'react-native-paper';

import { spacing } from '@/theme';

interface FormInputProps<T extends FieldValues> extends Omit<
  TextInputProps,
  'value' | 'onChangeText' | 'error' | 'theme'
> {
  /** Objeto `control` do React Hook Form. */
  control?: Control<T>;
  /** Nome do campo — tipado contra o schema, então um typo vira erro de compilação. */
  name?: Path<T>;
  label: string;
  /** Exibe o campo como senha, com botão de mostrar/ocultar. */
  senha?: boolean;
  /** Alternativa simples para telas sem React Hook Form. */
  value?: string;
  /** Alternativa simples para telas sem React Hook Form. */
  onChangeText?: (text: string) => void;
}

/**
 * Input padronizado, compatível tanto com React Hook Form quanto com estado simples.
 */
export function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  senha = false,
  value,
  onChangeText,
  ...props
}: FormInputProps<T>) {
  const [senhaVisivel, setSenhaVisivel] = useState(false);

  if (control && name) {
    return (
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, onBlur, value: valor }, fieldState: { error } }) => (
          <View style={styles.container}>
            <TextInput
              mode="outlined"
              label={label}
              value={valor ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={!!error}
              secureTextEntry={senha && !senhaVisivel}
              autoCapitalize={senha ? 'none' : props.autoCapitalize}
              right={
                senha ? (
                  <TextInput.Icon
                    icon={senhaVisivel ? 'eye-off' : 'eye'}
                    onPress={() => setSenhaVisivel((visivel) => !visivel)}
                    accessibilityLabel={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
                  />
                ) : undefined
              }
              {...props}
            />

            <HelperText type="error" visible={!!error}>
              {error?.message}
            </HelperText>
          </View>
        )}
      />
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        mode="outlined"
        label={label}
        value={value ?? ''}
        onChangeText={onChangeText}
        secureTextEntry={senha && !senhaVisivel}
        autoCapitalize={senha ? 'none' : props.autoCapitalize}
        right={
          senha ? (
            <TextInput.Icon
              icon={senhaVisivel ? 'eye-off' : 'eye'}
              onPress={() => setSenhaVisivel((visivel) => !visivel)}
              accessibilityLabel={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
            />
          ) : undefined
        }
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.xs,
  },
});
