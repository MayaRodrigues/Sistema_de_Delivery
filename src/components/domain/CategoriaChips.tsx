import { ScrollView, StyleSheet } from 'react-native';
import { Chip } from 'react-native-paper';

import { brand, neutral, spacing } from '@/theme';
import type { Categoria } from '@/types';

interface CategoriaChipsProps {
  categorias: Categoria[];
  /** `null` = "Todos". */
  selecionada: number | null;
  onSelecionar: (categoriaId: number | null) => void;
}

/**
 * Filtro horizontal de categorias.
 *
 * Tocar na categoria já selecionada a DESMARCA (volta para "Todos") — é o que o
 * usuário espera de um filtro, e evita que ele fique preso numa categoria sem
 * perceber que precisa rolar até o chip "Todos".
 */
export function CategoriaChips({ categorias, selecionada, onSelecionar }: CategoriaChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <Chip
        selected={selecionada === null}
        onPress={() => onSelecionar(null)}
        style={[styles.chip, selecionada === null && styles.chipSelecionado]}
        textStyle={selecionada === null ? styles.textoSelecionado : undefined}
        showSelectedCheck={false}
      >
        Todos
      </Chip>

      {categorias.map((categoria) => {
        const ativo = selecionada === categoria.id;

        return (
          <Chip
            key={categoria.id}
            icon={categoria.icone ?? 'food'}
            selected={ativo}
            onPress={() => onSelecionar(ativo ? null : categoria.id)}
            style={[styles.chip, ativo && styles.chipSelecionado]}
            textStyle={ativo ? styles.textoSelecionado : undefined}
            showSelectedCheck={false}
          >
            {categoria.nome}
          </Chip>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  chip: { backgroundColor: neutral.surface },
  chipSelecionado: { backgroundColor: brand.primary },
  textoSelecionado: { color: neutral.white, fontWeight: '700' },
});
