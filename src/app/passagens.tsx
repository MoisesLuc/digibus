import { Redirect } from 'expo-router';
import { SectionList, Text, View } from 'react-native';
import { Botao, Cabecalho, Cartao, estilos, Etiqueta, confirmAction, showAlert } from '../componentes';
import { useDigiBus } from '../contexto';
import { formatarData, formatarHorario } from '../modelos';

export default function Passagens() {
  const { usuario, viagens, passagens, rotas, cancelarPassagem } = useDigiBus();

  if (!usuario || usuario.perfil === 'administrador') return <Redirect href="/inicio" />;

  let lista = passagens;
  if (usuario.perfil === 'cliente') {
    lista = passagens.filter(item => item.clienteId === usuario.id);
  }

  const secoes = [
    {
      title: 'Ativas',
      data: lista.filter(item => item.status === 'ativa'),
    },
    {
      title: 'Canceladas',
      data: lista.filter(item => item.status === 'cancelada'),
    },
  ].filter(secao => secao.data.length > 0);

  return (
    <SectionList
      style={estilos.pagina}
      contentContainerStyle={estilos.conteudo}
      sections={secoes}
      keyExtractor={item => String(item.id)}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        <Cabecalho
          titulo={
            usuario.perfil === 'cliente' ? 'Minhas passagens' : 'Passagens'
          }
          descricao="Acompanhe as passagens e os dados de cada viagem."
        />
      }
      ListEmptyComponent={
        <Cartao>
          <Text style={estilos.detalhe}>Nenhuma passagem encontrada.</Text>
        </Cartao>
      }
      renderSectionHeader={({ section }) => (
        <Text style={estilos.subtitulo}>{section.title}</Text>
      )}
      renderItem={({ item }) => {
        const viagem = viagens.find(v => v.id === item.viagemId);
        const rota = rotas.find(r => r.id === viagem?.rotaId);
        return (
          <View
            style={[
              estilos.linhaLista,
              { backgroundColor: '#fff', borderWidth: 1, borderRadius: 7 },
            ]}
          >
            <View style={[estilos.colunaLista, { flexBasis: 200 }]}>
              <Text style={estilos.destaque}>
                {rota
                  ? `${rota.cidadeOrigem} → ${rota.cidadeDestino}`
                  : 'Viagem não encontrada'}
              </Text>
              <Text style={estilos.detalhe}>
                {viagem
                  ? `${formatarData(viagem.data)} · ${formatarHorario(viagem.horarioPartida)}`
                  : ''}
              </Text>
            </View>
            <View style={estilos.colunaLista}>
              <Text style={estilos.texto}>{item.nomePassageiro}</Text>
              <Text style={estilos.detalhe}>
                Poltrona {item.poltrona} · {item.telefonePassageiro}
              </Text>
            </View>
            <Etiqueta texto={item.status} />
            {item.status === 'ativa' && (
              <Botao
                titulo="Cancelar passagem"
                secundario
                aoPressionar={() =>
                  confirmAction(
                    'Cancelar passagem',
                    'Deseja cancelar esta passagem?',
                    'Cancelar passagem',
                    () =>
                      cancelarPassagem(item.id).catch(error =>
                        showAlert(
                          'Não foi possível cancelar a passagem',
                          error instanceof Error
                            ? error.message
                            : String(error),
                        ),
                      ),
                  )
                }
              />
            )}
          </View>
        );
      }}
    />
  );
}
