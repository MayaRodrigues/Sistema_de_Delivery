import { StyleSheet } from 'react-native';
import { Searchbar } from 'react-native-paper';

import { neutral, radius } from '@/theme';

interface SearchBarProps {
  valor: string;
  onChange: (texto: string) => void;
  placeholder?: string;
}

/**
 * Campo de busca padronizado.
 *
 * Componente controlado e "burro" de propósito: o debounce é responsabilidade
 * de quem consulta o banco (via `useDebounce`), não do input. Se o atraso
 * ficasse aqui, o campo pareceria travado ao digitar — o texto só apareceria
 * 300ms depois.
 */
export function SearchBar({ valor, onChange, placeholder = 'Buscar...' }: SearchBarProps) {
  return (
    <Searchbar
      placeholder={placeholder}
      value={valor}
      onChangeText={onChange}
      style={styles.barra}
      inputStyle={styles.input}
      elevation={0}
      autoCapitalize="none"
      autoCorrect={false}
      // O X de limpar só aparece quando há texto — comportamento padrão do Paper.
      clearButtonMode="while-editing"
    />
  );
}

const styles = StyleSheet.create({
  barra: {
    backgroundColor: neutral.surface,
    borderRadius: radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: neutral.outline,
  },
  input: { minHeight: 44 },
});
