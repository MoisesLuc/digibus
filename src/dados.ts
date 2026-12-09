import { Administrador, Atendente, Cliente, Notificacao, Onibus, Passagem, Rota, Usuario, Viagem } from './modelos';

export const usuariosIniciais: Usuario[] = [
  new Cliente(1, 'Ana Silva', 'ana@exemplo.com', '(84) 99999-1000', true),
  new Atendente(2, 'Carlos Souza', 'carlos@exemplo.com', '(84) 99999-2000', true),
  new Administrador(3, 'Maria Costa', 'maria@exemplo.com', '(84) 99999-3000', true),
];

export const onibus: Onibus[] = [];

export const rotas: Rota[] = [];

export const viagensIniciais: Viagem[] = [];

export const passagensIniciais: Passagem[] = [];

export const notificacoesIniciais: Notificacao[] = [];
