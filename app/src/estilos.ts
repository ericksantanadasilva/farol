import { StyleSheet } from 'react-native';

export const cores = {
  fundo: '#0b0814',
  texto: '#ffffff',
  textoFraco: '#c4bbd6',
  campo: '#1a1426',
  borda: '#4a3d66',
  erro: '#ff6b5e',
  ok: '#8df0a8',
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
