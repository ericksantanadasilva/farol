import { StyleSheet } from 'react-native';

export const fontes = {
  texto: 'Barlow_500Medium',
  textoForte: 'Barlow_700Bold',
  hud: 'BarlowCondensed_600SemiBold',
  hudTitulo: 'BarlowCondensed_800ExtraBold_Italic',
};

export const cores = {
  fundo: '#0b0814',
  texto: '#ffffff',
  textoFraco: '#c4bbd6',
  campo: '#1a1426',
  borda: '#4a3d66',
  erro: '#ff6b5e',
  ok: '#8df0a8',
  rosa: '#ff4fb0',
  cpu: '#ff5fa2',
  ram: '#3fe0d0',
  disco: '#b78cff',
  critico: '#ff4a3d',
  aviso: '#ffc371',
  painel: 'rgba(12, 8, 22, 0.72)',
};

export const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
    padding: 24,
    justifyContent: 'center',
    gap: 10,
  },
  titulo: {
    color: cores.texto,
    fontSize: 44,
    fontWeight: '800',
    fontStyle: 'italic',
  },
  texto: {
    color: cores.textoFraco,
    fontSize: 15,
  },
  rotulo: {
    color: cores.texto,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
  },
  campo: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.campo,
    color: cores.texto,
    fontSize: 15,
  },
  botao: {
    minHeight: 48,
    marginTop: 16,
    borderRadius: 6,
    backgroundColor: cores.texto,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoDesativado: {
    opacity: 0.4,
  },
  textoBotao: {
    color: '#000000',
    fontSize: 17,
    fontWeight: '700',
  },
});
