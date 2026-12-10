import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cancelPassagem, createPassagem, getPassagens } from './database/passagens';
import { createNotificacao, getNotificacoes, markNotificacaoLida } from './database/notificacoes';
import { getFuncionarios, saveFuncionario as saveFuncionarioQuery, setFuncionarioAtivo, type FuncionarioDados } from './database/funcionarios';
import { deleteOnibus, getOnibus, saveOnibus as saveOnibusQuery, type OnibusDados } from './database/frota';
import { deleteRota, getRotas, saveRota as saveRotaQuery, type RotaDados } from './database/rotas';
import { deleteViagem, getViagens, saveViagem as saveViagemQuery, type ViagemDados } from './database/viagens';
import { initializeDatabase } from './database/banco';
import { usuariosIniciais } from './dados';
import { Notificacao, Onibus, Passagem, Rota, StatusViagem, Usuario, Viagem, normalizarHorario, proximaPoltrona } from './modelos';

interface ContextoDigiBus {
  usuario: Usuario | null;
  usuarios: Usuario[];
  funcionarios: Usuario[];
  onibus: Onibus[];
  rotas: Rota[];
  viagens: Viagem[];
  passagens: Passagem[];
  notificacoes: Notificacao[];
  carregando: boolean;
  erroBanco: string | null;
  entrar: (usuario: Usuario) => void;
  sair: () => void;
  salvarFuncionario: (dados: FuncionarioDados, id?: number) => Promise<void>;
  desativarFuncionario: (id: number, ativo: boolean) => Promise<void>;
  salvarOnibus: (dados: OnibusDados, id?: number) => Promise<void>;
  excluirOnibus: (id: number) => Promise<void>;
  salvarRota: (dados: RotaDados, id?: number) => Promise<void>;
  excluirRota: (id: number) => Promise<void>;
  salvarViagem: (dados: ViagemDados, id?: number) => Promise<void>;
  excluirViagem: (id: number) => Promise<void>;
  comprar: (viagemId: number, nome: string, telefone: string) => Promise<string | null>;
  cancelarPassagem: (id: number) => Promise<void>;
  atualizarViagem: (
    id: number,
    status: StatusViagem,
    motivo: string,
    horario: string,
  ) => Promise<string | null>;
  marcarLida: (id: number) => Promise<void>;
}

const Contexto = createContext<ContextoDigiBus | null>(null);

export function ProvedorDigiBus({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(usuariosIniciais[0]);
  const [funcionarios, setFuncionarios] = useState<Usuario[]>([]);
  const [onibus, setOnibus] = useState<Onibus[]>([]);
  const [rotas, setRotas] = useState<Rota[]>([]);
  const [viagens, setViagens] = useState<Viagem[]>([]);
  const [passagens, setPassagens] = useState<Passagem[]>([]);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erroBanco, setErroBanco] = useState<string | null>(null);

  const carregarDados = useCallback(async () => {
    const [employeeRows, busRows, routeRows, tripRows, passageRows, noticeRows] =
      await Promise.all([
        getFuncionarios(),
        getOnibus(),
        getRotas(),
        getViagens(),
        getPassagens(),
        getNotificacoes(),
      ]);

    setFuncionarios(employeeRows);
    setOnibus(busRows);
    setRotas(routeRows);
    setViagens(tripRows);
    setPassagens(passageRows);
    setNotificacoes(noticeRows);
  }, []);

  useEffect(() => {
    initializeDatabase()
      .then(carregarDados)
      .catch(error => {
        console.error('Não foi possível carregar o banco SQLite.', error);
        setErroBanco(error instanceof Error ? error.message : String(error));
      })
      .finally(() => setCarregando(false));
  }, [carregarDados]);

  async function salvarFuncionario(dados: FuncionarioDados, id?: number) {
    await saveFuncionarioQuery(dados, id);
    await carregarDados();
  }

  async function desativarFuncionario(id: number, ativo: boolean) {
    await setFuncionarioAtivo(id, !ativo);
    await carregarDados();
  }

  async function salvarOnibus(dados: OnibusDados, id?: number) {
    await saveOnibusQuery(dados, id);
    await carregarDados();
  }

  async function excluirOnibus(id: number) {
    await deleteOnibus(id);
    await carregarDados();
  }

  async function salvarRota(dados: RotaDados, id?: number) {
    await saveRotaQuery(dados, id);
    await carregarDados();
  }

  async function excluirRota(id: number) {
    await deleteRota(id);
    await carregarDados();
  }

  async function salvarViagem(dados: ViagemDados, id?: number) {
    await saveViagemQuery(dados, id);
    await carregarDados();
  }

  async function excluirViagem(id: number) {
    await deleteViagem(id);
    await carregarDados();
  }

  async function comprar(viagemId: number, nome: string, telefone: string) {
    if (
      !usuario ||
      (usuario.perfil !== 'cliente' && usuario.perfil !== 'atendente')
    ) {
      return 'Perfil não autorizado.';
    }

    const viagem = viagens.find(item => item.id === viagemId);
    const veiculo = onibus.find(item => item.id === viagem?.onibusId);
    if (!viagem || !veiculo) return 'Viagem não encontrada.';
    if (viagem.status === 'cancelada') return 'Esta viagem foi cancelada.';
    if (!nome.trim()) {
      return 'Informe o nome do passageiro.';
    }

    const poltrona = proximaPoltrona(viagem, veiculo, passagens);
    if (!poltrona) return 'Não há lugares disponíveis.';

    await createPassagem({
      viagemId,
      nomePassageiro: nome.trim(),
      telefonePassageiro: telefone.trim(),
      poltrona,
      status: 'ativa',
      dataCompra: new Date().toISOString().slice(0, 10),
      clienteId: usuario.perfil === 'cliente' ? usuario.id : undefined,
      atendenteId: usuario.perfil === 'atendente' ? usuario.id : undefined,
    });
    await carregarDados();
    return null;
  }

  async function cancelarPassagem(id: number) {
    const passagem = passagens.find(item => item.id === id);
    if (
      !passagem ||
      !usuario ||
      (usuario.perfil !== 'atendente' && passagem.clienteId !== usuario.id)
    ) {
      return;
    }

    await cancelPassagem(id);
    await carregarDados();
  }

  async function atualizarViagem(
    id: number,
    status: StatusViagem,
    motivo: string,
    horario: string,
  ) {
    if (usuario?.perfil !== 'atendente') return 'Perfil não autorizado.';

    const viagem = viagens.find(item => item.id === id);
    if (!viagem) return 'Viagem não encontrada.';
    if (status === 'cancelada' && viagem.status === 'cancelada') {
      return 'Esta viagem já foi cancelada.';
    }
    if (status === 'normal') return 'Selecione atraso ou cancelamento.';
    if (!motivo.trim()) return 'Informe o motivo.';
    if (status === 'atrasada' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(horario)) {
      return 'Informe o novo horário de chegada no formato HH:MM.';
    }

    await saveViagemQuery(
      {
        ...viagem,
        status,
        motivo: motivo.trim(),
        horarioChegadaPrevisto:
          status === 'atrasada'
            ? normalizarHorario(horario)
            : viagem.horarioChegadaPrevisto,
      },
      id,
    );

    const rota = rotas.find(item => item.id === viagem.rotaId);
    const clientIds = [
      ...new Set(
        passagens
          .filter(
            passage =>
              passage.viagemId === id &&
              passage.status === 'ativa' &&
              passage.clienteId !== undefined,
          )
          .map(passage => passage.clienteId!),
      ),
    ];

    await Promise.all(
      clientIds.map(clienteId =>
        createNotificacao({
          clienteId,
          viagemId: id,
          mensagem: `Viagem ${rota?.cidadeOrigem} → ${rota?.cidadeDestino} ${status}. ${motivo.trim()}${
            status === 'atrasada'
              ? ` Nova chegada prevista: ${horario}.`
              : ''
          }`,
          dataEnvio: new Date().toISOString().slice(0, 10),
          lida: false,
        }),
      ),
    );
    await carregarDados();
    return null;
  }

  async function marcarLida(id: number) {
    await markNotificacaoLida(id);
    await carregarDados();
  }

  return (
    <Contexto.Provider
      value={{
        usuario,
        usuarios: usuariosIniciais,
        funcionarios,
        onibus,
        rotas,
        viagens,
        passagens,
        notificacoes,
        carregando,
        erroBanco,
        entrar: setUsuario,
        sair: () => setUsuario(null),
        salvarFuncionario,
        desativarFuncionario,
        salvarOnibus,
        excluirOnibus,
        salvarRota,
        excluirRota,
        salvarViagem,
        excluirViagem,
        comprar,
        cancelarPassagem,
        atualizarViagem,
        marcarLida,
      }}
    >
      {children}
    </Contexto.Provider>
  );
}

export function useDigiBus() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('O contexto DigiBus não foi encontrado.');
  return contexto;
}
