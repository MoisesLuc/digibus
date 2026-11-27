# Relatório — protótipo DigiBus

## Objetivo e escopo

Este trabalho apresenta um protótipo mobile em React Native e Expo baseado nos documentos de visão e de modelos do DigiBus. O sistema ajuda passageiros da região do Seridó a consultar viagens e ilustra o atendimento de bilheteria e a visão administrativa. Embora o documento de visão proponha Django e PostgreSQL para a versão web, esta entrega é um aplicativo de interface com dados simulados, conforme a proposta da disciplina.

## Modelagem

As classes estão em `src/modelos.ts` e os exemplos em `src/dados.ts`. `Usuario` é abstrata e possui identificador, nome, e-mail, telefone, situação e perfil. `Administrador`, `Atendente` e `Cliente` a estendem. A senha e os métodos de autenticação não foram incluídos, pois a seleção de perfil é apenas uma demonstração, sem credenciais reais.

| Entidade | Campos e relações |
| --- | --- |
| Ônibus | Identificador, placa, modelo e capacidade. |
| Rota | Identificador, cidades de origem e destino e lista de paradas. |
| Viagem | Identificador, IDs da rota e do ônibus, data, horários, status e motivo. |
| Passagem | Identificador, ID da viagem, nome e telefone do passageiro, poltrona, status, data da compra e IDs opcionais do cliente e do atendente. |
| Notificação | Identificador, IDs do cliente e da viagem, mensagem, data de envio e situação de leitura. |

Uma rota e um ônibus podem estar associados a várias viagens. Cada passagem pertence a uma viagem e pode estar vinculada a um cliente ou registrada por um atendente. Cada notificação se refere a um cliente e a uma viagem. Os lugares livres são calculados pela capacidade do ônibus menos as passagens ativas daquela viagem. Passagens canceladas não ocupam lugares.

## Telas e navegação

- **Painel e perfis:** a aplicação abre no perfil de cliente. O botão de usuário no canto superior permite alternar entre cliente, atendente e administrador fictícios. O menu lateral se adapta a cada perfil e é recolhível em telas menores.
- **Visão geral:** indicadores e viagens; para o cliente, também apresenta suas passagens ativas.
- **Viagens:** busca por origem, destino e data, com horários, situação e lotação. Cada cartão leva aos detalhes da viagem; o administrador também pode abrir formulários para cadastrar ou editar viagens.
- **Detalhes da viagem:** rota, paradas, ônibus e ocupação. Há campos demonstrativos para passagem e, para o atendente, para atraso ou cancelamento.
- **Passagens e notificações:** o cliente consulta suas passagens e avisos; o atendente consulta as passagens registradas.
- **Funcionários, frota e rotas:** listas, busca e formulários de cadastro e edição para o administrador.

As telas usam Expo Router, Context API, `FlatList`, `SectionList` e `Pressable`. O visual foi reorganizado como painel de gestão, com cores da identidade do projeto, cartões de indicadores e listas responsivas. A seleção de perfil e as verificações de acesso servem apenas para apresentar os fluxos, não para oferecer segurança.

## Limitações e próximos passos

Os dados são simulados e reiniciados ao recarregar ou fechar o aplicativo. Os formulários aceitam digitação, mas salvar, excluir, desativar, registrar passagem, alterar ou cancelar viagem e cancelar passagem estão desabilitados: não há gravação nesta versão da interface. As buscas e a troca de perfil funcionam localmente. Não existe backend, banco de dados, autenticação por e-mail e senha, pagamento, localização em tempo real, notificações externas nem relatórios mensais ou anuais.

Para produção, será necessário implementar esses recursos no servidor, proteger senhas e permissões, persistir os dados e garantir transações e unicidade de poltronas no banco para impedir vendas duplicadas simultâneas. As validações locais não substituem regras de segurança do servidor. As datas dos exemplos são fictícias e fixas.

## Execução e verificação

Na pasta do projeto, execute `npm install` e depois `npm start`; abra o QR code no Expo Go ou use as opções do terminal para Android, iOS ou web. Use o botão de perfil no canto superior para explorar as telas de cada usuário.

Execute a instalação e o Expo no mesmo ambiente: Windows ou WSL. As dependências nativas variam conforme o sistema; ao alternar entre eles, execute `npm install --include=optional` no ambiente escolhido antes de iniciar. Se o servidor já estiver aberto, encerre-o e reinicie com `npx expo start --clear`.

Verificações: `npx tsc --noEmit`, `npx expo lint` e `node --experimental-transform-types --test testes/modelos.test.mjs` (Node.js 24; essa opção não está disponível no Node.js 26). Os testes cobrem lotação e reaproveitamento de poltrona cancelada.
