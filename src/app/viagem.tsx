import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Botao, Cabecalho, Campo, Cartao, estilos, Etiqueta, showAlert } from '../componentes';
import { useDigiBus } from '../contexto';
import { formatarData, formatarHorario, formatarHorarioDigitado, lugaresLivres } from '../modelos';

export default function DetalhesViagem() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    usuario,
    viagens,
    passagens,
    onibus,
    rotas,
    comprar,
    atualizarViagem,
  } = useDigiBus();
  const [nome, setNome] = useState(
    usuario?.perfil === 'cliente' ? usuario.nome : '',
  );
  const [telefone, setTelefone] = useState(
    usuario?.perfil === 'cliente' ? usuario.telefone : '',
  );
  const [motivo, setMotivo] = useState('');
  const [horario, setHorario] = useState('');
  const [atualizando, setAtualizando] = useState(false);
  const atualizacaoEmAndamento = useRef(false);

  if (!usuario) return null;

  const viagem = viagens.find(item => String(item.id) === id);
  const rota = rotas.find(item => item.id === viagem?.rotaId);
  const veiculo = onibus.find(item => item.id === viagem?.onibusId);
  if (!viagem || !rota || !veiculo) {
    return (
      <ScrollView
        style={estilos.pagina}
        contentContainerStyle={estilos.conteudo}
      >
        <Text style={estilos.texto}>Viagem não encontrada.</Text>
        <Botao
          titulo="Voltar às viagens"
          aoPressionar={() => router.replace('/viagens')}
        />
      </ScrollView>
    );
  }

  const viagemId = viagem.id;
  const livres = lugaresLivres(viagem, veiculo, passagens);

  async function registrarPassagem() {
    try {
      const resultado = await comprar(viagemId, nome, telefone);
      if (resultado) {
        showAlert('Não foi possível registrar a passagem', resultado);
        return;
      }
      router.push('/passagens');
    } catch (error) {
      showAlert(
        'Não foi possível registrar a passagem',
        error instanceof Error ? error.message : String(error),
      );
    }
  }

  async function registrarOcorrencia(status: 'atrasada' | 'cancelada') {
    if (atualizacaoEmAndamento.current) return;
    atualizacaoEmAndamento.current = true;
    setAtualizando(true);

    try {
      const resultado = await atualizarViagem(
        viagemId,
        status,
        motivo,
        horario,
      );
      if (resultado) {
        showAlert('Não foi possível atualizar a viagem', resultado);
        return;
      }
      showAlert(
        status === 'cancelada' ? 'Viagem cancelada' : 'Viagem atualizada',
        status === 'cancelada'
          ? 'A viagem foi cancelada com sucesso.'
          : 'O atraso foi registrado com sucesso.',
      );
    } catch (error) {
      showAlert(
        'Não foi possível atualizar a viagem',
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      atualizacaoEmAndamento.current = false;
      setAtualizando(false);
    }
  }

  return (
    <ScrollView
      style={estilos.pagina}
      contentContainerStyle={estilos.conteudo}
      keyboardShouldPersistTaps="handled"
    >
      <Cabecalho
        titulo="Detalhes da viagem"
        descricao={`${rota.cidadeOrigem} → ${rota.cidadeDestino}`}
        acao={
          <Botao
            titulo="Voltar às viagens"
            secundario
            aoPressionar={() => router.navigate('/viagens')}
          />
        }
      />
      <Cartao>
        <View style={estilos.cabecalho}>
          <Text style={estilos.subtitulo}>Informações da viagem</Text>
          <Etiqueta texto={viagem.status} />
        </View>
        <View style={estilos.linha}>
          <View style={estilos.colunaLista}>
            <Text style={estilos.detalhe}>Trajeto</Text>
            <Text style={estilos.texto}>
              {rota.cidadeOrigem} → {rota.cidadeDestino}
            </Text>
          </View>
          <View style={estilos.colunaLista}>
            <Text style={estilos.detalhe}>Data e horários</Text>
            <Text style={estilos.texto}>
              {formatarData(viagem.data)} ·{' '}
              {formatarHorario(viagem.horarioPartida)} –{' '}
              {formatarHorario(viagem.horarioChegadaPrevisto)}
            </Text>
          </View>
          <View style={estilos.colunaLista}>
            <Text style={estilos.detalhe}>Ônibus</Text>
            <Text style={estilos.texto}>
              {veiculo.modelo} · {veiculo.placa}
            </Text>
          </View>
          <View style={estilos.colunaLista}>
            <Text style={estilos.detalhe}>Ocupação</Text>
            <Text style={estilos.texto}>
              {veiculo.capacidade - livres} de {veiculo.capacidade} · {livres}{' '}
              livres
            </Text>
          </View>
        </View>
        <Text style={estilos.detalhe}>
          Paradas: {rota.paradas.join(', ') || 'Sem paradas'}
          {viagem.motivo ? `\nMotivo: ${viagem.motivo}` : ''}
        </Text>
      </Cartao>

      {usuario.perfil !== 'administrador' && (
        <Cartao>
          <Text style={estilos.subtitulo}>
            {usuario.perfil === 'atendente'
              ? 'Registrar venda no balcão'
              : 'Solicitar passagem'}
          </Text>
          <Text style={estilos.detalhe}>
            Preencha os dados do passageiro para registrar a passagem.
          </Text>
          <View style={estilos.linha}>
            <Campo
              rotulo="Nome do passageiro"
              value={nome}
              onChangeText={setNome}
            />
            <Campo
              rotulo="Telefone do passageiro (opcional)"
              value={telefone}
              onChangeText={setTelefone}
              keyboardType="phone-pad"
            />
          </View>
          <View style={estilos.linha}>
            <Botao
              titulo="Registrar passagem"
              aoPressionar={() => void registrarPassagem()}
            />
          </View>
        </Cartao>
      )}
      {usuario.perfil === 'atendente' && (
        <Cartao>
          <Text style={estilos.subtitulo}>Registrar ocorrência</Text>
          <Text style={estilos.detalhe}>
            Informe o motivo e, em caso de atraso, o novo horário de chegada.
          </Text>
          <View style={estilos.linha}>
            <Campo
              rotulo="Motivo da ocorrência"
              value={motivo}
              onChangeText={setMotivo}
              placeholder="Informe o motivo"
            />
            <Campo
              rotulo="Nova chegada prevista"
              value={horario}
              onChangeText={valor =>
                setHorario(formatarHorarioDigitado(valor))
              }
              placeholder="HH:MM"
              keyboardType="number-pad"
            />
          </View>
          <View style={estilos.linha}>
            <Botao
              titulo="Registrar atraso"
              aoPressionar={() => void registrarOcorrencia('atrasada')}
              desabilitado={atualizando}
            />
            <Botao
              titulo="Cancelar viagem"
              secundario
              aoPressionar={() => void registrarOcorrencia('cancelada')}
              desabilitado={atualizando || viagem.status === 'cancelada'}
            />
          </View>
        </Cartao>
      )}
    </ScrollView>
  );
}
