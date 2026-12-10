import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Botao, Cabecalho, Campo, Cartao, cores, estilos, showAlert } from '../componentes';
import { useDigiBus } from '../contexto';
import { formatarData, formatarDataDigitada, formatarHorario, formatarHorarioDigitado, normalizarHorario, StatusViagem } from '../modelos';

type TipoFormulario = 'funcionarios' | 'onibus' | 'rotas' | 'viagens';
type Opcao = { valor: string; titulo: string };
type Valores = {
  nome: string;
  email: string;
  telefone: string;
  perfil: string;
  placa: string;
  modelo: string;
  capacidade: string;
  cidadeOrigem: string;
  cidadeDestino: string;
  paradas: string;
  rotaId: string;
  onibusId: string;
  data: string;
  horarioPartida: string;
  horarioChegadaPrevisto: string;
  status: StatusViagem;
  motivo: string;
};

const valoresVazios: Valores = {
  nome: '',
  email: '',
  telefone: '',
  perfil: 'atendente',
  placa: '',
  modelo: '',
  capacidade: '',
  cidadeOrigem: '',
  cidadeDestino: '',
  paradas: '',
  rotaId: '',
  onibusId: '',
  data: '',
  horarioPartida: '',
  horarioChegadaPrevisto: '',
  status: 'normal',
  motivo: '',
};

function Seletor({
  rotulo,
  opcoes,
  valor,
  aoSelecionar,
}: {
  rotulo: string;
  opcoes: Opcao[];
  valor: string;
  aoSelecionar: (valor: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const selecionado = opcoes.find(opcao => opcao.valor === valor);

  return (
    <View style={{ gap: 2, flexGrow: 1, flexBasis: 240 }}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      {opcoes.length ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: aberto }}
            onPress={() => setAberto(!aberto)}
            style={estilos.campo}
          >
            <Text style={{ color: cores.texto }}>
              {selecionado?.titulo ?? 'Selecione uma opção'}
            </Text>
          </Pressable>
          {aberto &&
            <View style={{ gap: 1 }}>
              {opcoes.map(opcao => (
                <Pressable
                  key={opcao.valor}
                  accessibilityRole="button"
                  onPress={() => {
                    aoSelecionar(opcao.valor);
                    setAberto(false);
                  }}
                  style={[
                    estilos.campo,
                    { minHeight: 30, paddingVertical: 3 },
                    valor === opcao.valor && { borderColor: cores.azul },
                  ]}
                >
                  <Text style={{ color: cores.texto }}>{opcao.titulo}</Text>
                </Pressable>
              ))}
            </View>}
        </>
      ) : (
        <Text style={estilos.detalhe}>Nenhuma opção cadastrada.</Text>
      )}
    </View>
  );
}

function dataParaBanco(data: string) {
  const numeros = data.replace(/\D/g, '');
  return `${numeros.slice(4, 8)}${numeros.slice(2, 4)}${numeros.slice(0, 2)}`;
}

function dataValida(data: string) {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data);
  if (!partes) return false;

  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);
  const dataEscolhida = new Date(ano, mes - 1, dia);

  return (
    dataEscolhida.getFullYear() === ano &&
    dataEscolhida.getMonth() === mes - 1 &&
    dataEscolhida.getDate() === dia
  );
}

function horarioValido(horario: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(horario);
}

export default function Formulario() {
  const { tipo, id } = useLocalSearchParams<{ tipo: string; id?: string }>();
  return (
    <FormularioConteudo key={`${tipo}:${id ?? ''}`} tipo={tipo} id={id} />
  );
}

function FormularioConteudo({ tipo, id }: { tipo: string; id?: string }) {
  const {
    usuario,
    funcionarios,
    onibus,
    rotas,
    viagens,
    carregando,
    salvarFuncionario,
    salvarOnibus,
    salvarRota,
    salvarViagem,
  } = useDigiBus();
  const [salvando, setSalvando] = useState(false);
  const tipoValido =
    tipo === 'funcionarios' ||
    tipo === 'onibus' ||
    tipo === 'rotas' ||
    tipo === 'viagens';

  const employee = funcionarios.find(item => String(item.id) === id);
  const bus = onibus.find(item => String(item.id) === id);
  const route = rotas.find(item => String(item.id) === id);
  const trip = viagens.find(item => String(item.id) === id);

  const [values, setValues] = useState<Valores>(() => {
    const updatedValues = { ...valoresVazios };

    if (tipo === 'funcionarios' && employee) {
      Object.assign(updatedValues, {
        nome: employee.nome,
        email: employee.email,
        telefone: employee.telefone,
        perfil: employee.perfil,
      });
    } else if (tipo === 'onibus' && bus) {
      Object.assign(updatedValues, {
        placa: bus.placa,
        modelo: bus.modelo,
        capacidade: String(bus.capacidade),
      });
    } else if (tipo === 'rotas' && route) {
      Object.assign(updatedValues, {
        cidadeOrigem: route.cidadeOrigem,
        cidadeDestino: route.cidadeDestino,
        paradas: route.paradas.join(', '),
      });
    } else if (tipo === 'viagens' && trip) {
      Object.assign(updatedValues, {
        rotaId: String(trip.rotaId),
        onibusId: String(trip.onibusId),
        data: formatarData(trip.data),
        horarioPartida: formatarHorario(trip.horarioPartida),
        horarioChegadaPrevisto: formatarHorario(trip.horarioChegadaPrevisto),
        status: trip.status,
        motivo: trip.motivo,
      });
    }

    return updatedValues;
  });

  if (!usuario || usuario.perfil !== 'administrador') {
    return <Redirect href="/inicio" />;
  }
  if (!tipoValido) return <Redirect href="/inicio" />;

  const cadastro: TipoFormulario = tipo;
  const currentRecord = {
    funcionarios: employee,
    onibus: bus,
    rotas: route,
    viagens: trip,
  }[cadastro];

  const voltar = () => {
    if (cadastro === 'viagens') {
      router.navigate('/viagens');
    } else {
      router.navigate({
        pathname: '/cadastros',
        params: { tipo: cadastro },
      });
    }
  };

  if (id && !currentRecord && !carregando) {
    return (
      <ScrollView
        style={estilos.pagina}
        contentContainerStyle={estilos.conteudo}
      >
        <Text style={estilos.texto}>Registro não encontrado.</Text>
        <Botao titulo="Voltar" aoPressionar={voltar} />
      </ScrollView>
    );
  }

  const names: Record<TipoFormulario, string> = {
    funcionarios: 'funcionário',
    onibus: 'ônibus',
    rotas: 'rota',
    viagens: 'viagem',
  };
  const nome = names[cadastro];
  const acao = id ? 'Editar' : 'Cadastrar';
  const atualizarValor = (campo: keyof Valores, valor: string) =>
    setValues(anteriores => ({ ...anteriores, [campo]: valor }));

  function validarCadastro() {
    if (cadastro === 'funcionarios') {
      if (!values.nome.trim() || !values.email.trim() || !values.telefone.trim()) {
        return 'Preencha nome, e-mail e telefone do funcionário.';
      }
      if (!values.email.includes('@')) return 'Informe um e-mail válido.';
    }

    if (cadastro === 'onibus') {
      if (!values.placa.trim() || !values.modelo.trim()) {
        return 'Preencha a placa e o modelo do ônibus.';
      }
      if (!Number.isInteger(Number(values.capacidade)) || Number(values.capacidade) <= 0) {
        return 'Informe uma capacidade válida para o ônibus.';
      }
    }

    if (cadastro === 'rotas') {
      if (!values.cidadeOrigem.trim() || !values.cidadeDestino.trim()) {
        return 'Informe a cidade de origem e a cidade de destino.';
      }
    }

    if (cadastro === 'viagens') {
      if (!values.rotaId || !values.onibusId) {
        return 'Selecione uma rota e um ônibus.';
      }
      if (!dataValida(values.data)) {
        return 'Informe uma data válida no formato DD/MM/AAAA.';
      }
      if (!horarioValido(values.horarioPartida) || !horarioValido(values.horarioChegadaPrevisto)) {
        return 'Informe os horários válidos no formato HH:MM.';
      }
      if (id && values.status !== 'normal' && !values.motivo.trim()) {
        return 'Informe o motivo da situação da viagem.';
      }
    }

    return null;
  }

  async function salvar() {
    const erro = validarCadastro();
    if (erro) {
      showAlert('Confira os dados', erro);
      return;
    }

    setSalvando(true);
    try {
      if (cadastro === 'funcionarios') {
        await salvarFuncionario(
          {
            nome: values.nome,
            email: values.email,
            telefone: values.telefone,
            perfil: values.perfil === 'administrador' ? 'administrador' : 'atendente',
            ativo: employee?.ativo ?? true,
          },
          id ? Number(id) : undefined,
        );
      } else if (cadastro === 'onibus') {
        await salvarOnibus(
          {
            placa: values.placa,
            modelo: values.modelo,
            capacidade: Number(values.capacidade),
          },
          id ? Number(id) : undefined,
        );
      } else if (cadastro === 'rotas') {
        await salvarRota(
          {
            cidadeOrigem: values.cidadeOrigem,
            cidadeDestino: values.cidadeDestino,
            paradas: values.paradas
              .split(',')
              .map(parada => parada.trim())
              .filter(Boolean),
          },
          id ? Number(id) : undefined,
        );
      } else {
        await salvarViagem(
          {
            rotaId: Number(values.rotaId),
            onibusId: Number(values.onibusId),
            data: dataParaBanco(values.data),
            horarioPartida: normalizarHorario(values.horarioPartida),
            horarioChegadaPrevisto: normalizarHorario(
              values.horarioChegadaPrevisto,
            ),
            status: values.status,
            motivo: values.motivo,
          },
          id ? Number(id) : undefined,
        );
      }

      voltar();
    } catch (error) {
      showAlert(
        'Não foi possível salvar o cadastro',
        error instanceof Error ? error.message : String(error),
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <ScrollView
      style={estilos.pagina}
      contentContainerStyle={estilos.conteudo}
      keyboardShouldPersistTaps="handled"
    >
      <Cabecalho
        titulo={`${acao} ${nome}`}
        descricao="Preencha as informações do formulário abaixo."
        acao={
          <Botao titulo="Voltar à lista" secundario aoPressionar={voltar} />
        }
      />

      <Cartao style={{ gap: 6 }}>
        <Text style={estilos.subtitulo}>Dados do cadastro</Text>
        {cadastro === 'funcionarios' && (
          <>
            <View style={[estilos.linha, { rowGap: 6 }]}>
              <Campo
                rotulo="Nome completo"
                value={values.nome}
                onChangeText={valor => atualizarValor('nome', valor)}
                placeholder="Nome do funcionário"
              />
              <Campo
                rotulo="E-mail"
                value={values.email}
                onChangeText={valor => atualizarValor('email', valor)}
                keyboardType="email-address"
              />
              <Campo
                rotulo="Telefone"
                value={values.telefone}
                onChangeText={valor => atualizarValor('telefone', valor)}
                keyboardType="phone-pad"
              />
            </View>
            <Seletor
              rotulo="Perfil"
              valor={values.perfil}
              aoSelecionar={valor => atualizarValor('perfil', valor)}
              opcoes={[
                { valor: 'atendente', titulo: 'Atendente' },
                { valor: 'administrador', titulo: 'Administrador' },
              ]}
            />
          </>
        )}

        {cadastro === 'onibus' && (
          <View style={[estilos.linha, { rowGap: 6 }]}>
            <Campo
              rotulo="Placa"
              value={values.placa}
              onChangeText={valor => atualizarValor('placa', valor)}
            />
            <Campo
              rotulo="Modelo"
              value={values.modelo}
              onChangeText={valor => atualizarValor('modelo', valor)}
            />
            <Campo
              rotulo="Capacidade"
              value={values.capacidade}
              onChangeText={valor => atualizarValor('capacidade', valor)}
              keyboardType="number-pad"
            />
          </View>
        )}

        {cadastro === 'rotas' && (
          <View style={[estilos.linha, { rowGap: 6 }]}>
            <Campo
              rotulo="Cidade de origem"
              value={values.cidadeOrigem}
              onChangeText={valor => atualizarValor('cidadeOrigem', valor)}
            />
            <Campo
              rotulo="Cidade de destino"
              value={values.cidadeDestino}
              onChangeText={valor => atualizarValor('cidadeDestino', valor)}
            />
            <Campo
              rotulo="Paradas"
              value={values.paradas}
              onChangeText={valor => atualizarValor('paradas', valor)}
              placeholder="Separe as paradas por vírgula"
            />
          </View>
        )}

        {cadastro === 'viagens' && (
          <>
            <View style={{ gap: 6 }}>
              <Seletor
                rotulo="Rota"
                valor={values.rotaId}
                aoSelecionar={valor => atualizarValor('rotaId', valor)}
                opcoes={rotas.map(item => ({
                  valor: String(item.id),
                  titulo: `${item.cidadeOrigem} → ${item.cidadeDestino}`,
                }))}
              />
              <Seletor
                rotulo="Ônibus"
                valor={values.onibusId}
                aoSelecionar={valor => atualizarValor('onibusId', valor)}
                opcoes={onibus.map(item => ({
                  valor: String(item.id),
                  titulo: `${item.modelo} · ${item.placa}`,
                }))}
              />
            </View>
            <View style={[estilos.linha, { rowGap: 6 }]}>
              <Campo
                rotulo="Data"
                value={values.data}
                onChangeText={valor =>
                  atualizarValor('data', formatarDataDigitada(valor))
                }
                placeholder="DD/MM/AAAA"
                keyboardType="number-pad"
              />
              <Campo
                rotulo="Horário de partida"
                value={values.horarioPartida}
                onChangeText={valor =>
                  atualizarValor(
                    'horarioPartida',
                    formatarHorarioDigitado(valor),
                  )
                }
                placeholder="HH:MM"
                keyboardType="number-pad"
              />
              <Campo
                rotulo="Chegada prevista"
                value={values.horarioChegadaPrevisto}
                onChangeText={valor =>
                  atualizarValor(
                    'horarioChegadaPrevisto',
                    formatarHorarioDigitado(valor),
                  )
                }
                placeholder="HH:MM"
                keyboardType="number-pad"
              />
            </View>
            {id && (
              <>
                <Seletor
                  rotulo="Situação"
                  valor={values.status}
                  aoSelecionar={valor =>
                    atualizarValor('status', valor as StatusViagem)
                  }
                  opcoes={[
                    { valor: 'normal', titulo: 'Normal' },
                    { valor: 'atrasada', titulo: 'Atrasada' },
                    { valor: 'cancelada', titulo: 'Cancelada' },
                  ]}
                />
                <Campo
                  rotulo="Motivo"
                  value={values.motivo}
                  onChangeText={valor => atualizarValor('motivo', valor)}
                />
              </>
            )}
          </>
        )}

        <View style={[estilos.linha, { rowGap: 6 }]}>
          <Botao
            titulo={salvando ? 'Salvando...' : 'Salvar cadastro'}
            aoPressionar={() => void salvar()}
            desabilitado={salvando}
          />
          <Botao titulo="Cancelar" secundario aoPressionar={voltar} />
        </View>
      </Cartao>
    </ScrollView>
  );
}
