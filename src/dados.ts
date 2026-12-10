import { Administrador, Atendente, Cliente, Usuario } from './modelos';

export const usuariosIniciais: Usuario[] = [
  new Cliente(1, 'Ana Silva', 'ana@exemplo.com', '(84) 99999-1000', true),
  new Atendente(2, 'Carlos Souza', 'carlos@exemplo.com', '(84) 99999-2000', true),
  new Administrador(3, 'Maria Costa', 'maria@exemplo.com', '(84) 99999-3000', true),
];
