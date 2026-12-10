import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { Botao, Cabecalho, Cartao, cores, estilos, Etiqueta } from '../componentes';
import { useDigiBus } from '../contexto';
import { formatarData, formatarHorario, lugaresLivres } from '../modelos';

type IndicadorProps = {
  titulo: string;
  valor: number;
  detalhe: string;
  cor: string;
};

function Indicador({ titulo, valor, detalhe, cor }: IndicadorProps) {
  return (
    <View
      style={[
        estilos.cartao,
        {
          flexGrow: 1,
          flexBasis: 185,
          borderLeftWidth: 4,
          borderLeftColor: cor,
          gap: 7,
        },
      ]}
    >
      <Text style={estilos.detalhe}>{titulo}</Text>
      <Text
        style={{
          fontSize: 28,
          fontWeight: '700',
          color: cor,
        }}
      >
        {valor}
      </Text>
      <Text style={estilos.detalhe}>{detalhe}</Text>
    </View>
  );
}

export default function Inicio() {
  const { usuario, viagens, passagens, funcionarios, onibus, rotas } =
    useDigiBus();
  if (!usuario) return null;

  const cliente = usuario.perfil === 'cliente';
  const minhasPassagens = passagens.filter(
    item => item.clienteId === usuario.id && item.status === 'ativa',
  );
  const viagensAtrasadas = viagens.filter(
    item => item.status === 'atrasada',
  ).length;

  return (
    <ScrollView
      style={estilos.pagina}
      contentContainerStyle={estilos.conteudo}
    >
      <Cabecalho
        titulo="Visão geral"
        descricao={`Olá, ${usuario.nome.split(' ')[0]}. Acompanhe as informações do DigiBus.`}
        acao={
          <Botao
            titulo="Ver viagens"
            aoPressionar={() => router.push('/viagens')}
          />
        }
      />
      <Text style={estilos.subtitulo}>
        Resumo {cliente ? 'das suas viagens' : 'da operação'}
      </Text>
      <View style={estilos.linha}>
        {cliente && (
          <>
            <Indicador
              titulo="Minhas passagens"
              valor={minhasPassagens.length}
              detalhe="Passagens ativas"
              cor={cores.azul}
            />
            <Indicador
              titulo="Viagens com atraso"
              valor={viagensAtrasadas}
              detalhe="Acompanhe os horários"
              cor={cores.laranja}
            />
          </>
        )}
        {!cliente && (
          <>
            <Indicador
              titulo="Viagens cadastradas"
              valor={viagens.length}
              detalhe="Total de viagens"
              cor={cores.azul}
            />
            <Indicador
              titulo="Passagens ativas"
              valor={passagens.filter(item => item.status === 'ativa').length}
              detalhe="Registros cadastrados"
              cor={cores.verde}
            />
            <Indicador
              titulo="Viagens com atraso"
              valor={viagensAtrasadas}
              detalhe="Precisam de atenção"
              cor={cores.laranja}
            />
            {usuario.perfil === 'administrador' && (
              <Indicador
                titulo="Funcionários"
                valor={funcionarios.length}
                detalhe="Funcionários cadastrados"
                cor="#627397"
              />
            )}
            {usuario.perfil !== 'administrador' && (
              <Indicador
                titulo="Ônibus na frota"
                valor={onibus.length}
                detalhe="Veículos cadastrados"
                cor="#627397"
              />
            )}
          </>
        )}
      </View>
      {cliente && (
        <Cartao>
          <View style={estilos.cabecalho}>
            <View>
              <Text style={estilos.subtitulo}>Minhas viagens</Text>
              <Text style={estilos.detalhe}>
                Viagens com passagens ativas.
              </Text>
            </View>
            <Botao
              titulo="Minhas passagens"
              secundario
              aoPressionar={() => router.push('/passagens')}
            />
          </View>
          {minhasPassagens.length === 0 && (
            <Text style={estilos.detalhe}>
              Você não possui passagens ativas.
            </Text>
          )}
          {minhasPassagens.map(passagem => {
            const viagem = viagens.find(
              item => item.id === passagem.viagemId,
            );
            const rota = rotas.find(item => item.id === viagem?.rotaId);
            if (!viagem || !rota) {
              return (
                <Text key={passagem.id} style={estilos.detalhe}>
                  Detalhes da viagem não encontrados.
                </Text>
              );
            }

            return (
              <View style={estilos.linhaLista} key={passagem.id}>
                <View style={estilos.colunaLista}>
                  <Text style={estilos.destaque}>
                    {rota.cidadeOrigem} → {rota.cidadeDestino}
                  </Text>
                  <Text style={estilos.detalhe}>
                    Poltrona {passagem.poltrona}
                  </Text>
                </View>
                <View style={estilos.colunaLista}>
                  <Text style={estilos.texto}>
                    {formatarData(viagem.data)} ·{' '}
                    {formatarHorario(viagem.horarioPartida)}
                  </Text>
                </View>
                <Etiqueta texto={viagem.status} />
                <Botao
                  titulo="Detalhes"
                  secundario
                  aoPressionar={() =>
                    router.push({
                      pathname: '/viagem',
                      params: { id: String(viagem.id) },
                    })
                  }
                />
              </View>
            );
          })}
        </Cartao>
      )}
      <Cartao>
        <View style={estilos.cabecalho}>
          <View>
            <Text style={estilos.subtitulo}>
              {cliente ? 'Viagens em destaque' : 'Viagens cadastradas'}
            </Text>
            <Text style={estilos.detalhe}>
              Consulte os horários e a situação das viagens.
            </Text>
          </View>
          <Botao
            titulo="Ver todas"
            secundario
            aoPressionar={() => router.push('/viagens')}
          />
        </View>
        {viagens.map(viagem => {
          const rota = rotas.find(item => item.id === viagem.rotaId);
          const veiculo = onibus.find(item => item.id === viagem.onibusId);
          if (!rota || !veiculo) return null;

          return (
            <View style={estilos.linhaLista} key={viagem.id}>
              <View style={estilos.colunaLista}>
                <Text style={estilos.destaque}>
                  {rota.cidadeOrigem} → {rota.cidadeDestino}
                </Text>
                <Text style={estilos.detalhe}>{veiculo.modelo}</Text>
              </View>
              <View style={estilos.colunaLista}>
                <Text style={estilos.texto}>
                  {formatarData(viagem.data)} ·{' '}
                  {formatarHorario(viagem.horarioPartida)}
                </Text>
                <Text style={estilos.detalhe}>
                  {lugaresLivres(viagem, veiculo, passagens)} lugares livres
                </Text>
              </View>
              <Etiqueta texto={viagem.status} />
              <Botao
                titulo="Detalhes"
                secundario
                aoPressionar={() =>
                  router.push({
                    pathname: '/viagem',
                    params: { id: String(viagem.id) },
                  })
                }
              />
            </View>
          );
        })}
      </Cartao>
    </ScrollView>
  );
}
