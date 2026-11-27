# Relatório de desenvolvimento do protótipo DigiBus

## 1. Introdução

O DigiBus foi proposto como um sistema para auxiliar a consulta de viagens rodoviárias e a gestão de passagens na região do Seridó. A aplicação irá atender clientes, atendentes de bilheteria e gestores, permitindo organizar informações sobre trajetos, ônibus, viagens e passagens.

Neste trabalho, foi desenvolvido um protótipo de interface utilizando React Native e Expo.

## 2. Definição das entidades

As entidades representativas dos casos de uso, foram identificadas préviamente no **documento de modelos**. Nele, as classes já haviam sido organizadas em um diagrama construído com Mermaid, incluindo seus atributos, operações e relacionamentos. A partir do diagrama, identifiquei as seguintes entidades:

| Entidade | Motivo de sua inclusão |
| --- | --- |
| **Usuário** | Reúne os dados comuns às pessoas que utilizam o sistema, como nome, e-mail, telefone e situação do cadastro. É uma classe abstrata no modelo. |
| **Administrador** | Representa o perfil responsável pela gestão de funcionários, frota, rotas e viagens. |
| **Atendente** | Representa o funcionário da bilheteria, associado ao registro de compras presenciais e à atualização de ocorrências das viagens. |
| **Cliente** | Representa o passageiro que consulta viagens e acompanha suas passagens. |
| **Ônibus** | Identifica os veículos da frota e suas capacidades, necessárias para apresentar a lotação das viagens. |
| **Rota** | Representa o trajeto entre duas cidades e suas possíveis paradas. |
| **Viagem** | Representa uma saída específica, relacionando uma rota e um ônibus a uma data, horários e situação. |
| **Passagem** | Representa o registro de um passageiro em uma viagem, incluindo a poltrona e a situação da passagem. |
| **Notificação** | Representa os avisos destinados ao cliente sobre uma viagem. |

As classes `Administrador`, `Atendente` e `Cliente` herdam os dados comuns de `Usuario`. Os relacionamentos também orientaram a implementação: uma viagem se relaciona a uma rota e a um ônibus; uma passagem se relaciona a uma viagem e pode estar vinculada a um cliente ou a um atendente; uma notificação se relaciona a um cliente e a uma viagem.

A figura abaixo foi gerada a partir do diagrama Mermaid do documento de modelos. Ela representa o **modelo conceitual original**: os métodos e o campo de senha apresentados na figura são parte da proposta do sistema, mas não estão todos implementados nas classes ou disponíveis nas telas do protótipo.

![Diagrama de classes do modelo conceitual do DigiBus](assets/diagrama-modelo-conceitual.png)

**Figura 1 —** Diagrama de classes do documento de modelos do DigiBus.

## 3. Campos das entidades e dados simulados

Para definir os campos utilizados na aplicação, considerei o diagrama de classes e as necessidades descritas no **documento de visão**. Por exemplo, a consulta de lotação exige a capacidade do ônibus e o número de passagens ativas; a consulta de viagens exige origem, destino, data e horários; e o registro de uma passagem precisa dos dados do passageiro e da poltrona.

As classes do protótipo estão em [`src/modelos.ts`](src/modelos.ts), enquanto os registros fictícios iniciais estão em [`src/dados.ts`](src/dados.ts). Os relacionamentos são representados por identificadores, como `rotaId`, `onibusId` e `viagemId`, para associar os registros sem duplicar todas as informações.

### 3.1. Campos definidos

| Entidade | Campos no protótipo |
| --- | --- |
| **Usuário** | `id`, `nome`, `email`, `telefone`, `ativo` e `perfil`. |
| **Administrador, atendente e cliente** | Herdam os campos de usuário e possuem o respectivo `perfil`. |
| **Ônibus** | `id`, `placa`, `modelo` e `capacidade`. |
| **Rota** | `id`, `cidadeOrigem`, `cidadeDestino` e `paradas`, sendo as paradas uma lista de cidades. |
| **Viagem** | `id`, `rotaId`, `onibusId`, `data`, `horarioPartida`, `horarioChegadaPrevisto`, `status` e `motivo`. |
| **Passagem** | `id`, `viagemId`, `nomePassageiro`, `telefonePassageiro`, `poltrona`, `status`, `dataCompra` e os campos opcionais `clienteId` e `atendenteId`. |
| **Notificação** | `id`, `clienteId`, `viagemId`, `mensagem`, `dataEnvio` e `lida`. |

No código, as datas e os horários são armazenados como textos: as datas usam o formato `AAAA-MM-DD` e os horários usam `HH:MM`. Na interface, as datas são apresentadas no formato `DD/MM/AAAA`. O status da viagem pode ser `normal`, `atrasada` ou `cancelada`, enquanto o da passagem pode ser `ativa` ou `cancelada`.

O campo `senha` e as operações de autenticação aparecem no modelo conceitual, mas não foram incluídos nas classes do protótipo. A troca de perfil é demonstrativa e não representa login ou controle de acesso seguro. Da mesma forma, as operações descritas no diagrama representam responsabilidades previstas para o sistema, não uma indicação de que todas já funcionam na interface.

### 3.2. Usuários simulados

Foram definidos três usuários fictícios, um para cada perfil, todos com o campo `ativo` definido como verdadeiro:

| ID | Nome | E-mail | Telefone | Perfil |
| --- | --- | --- | --- | --- |
| 1 | Ana Silva | ana@exemplo.com | (84) 99999-1000 | Cliente |
| 2 | Carlos Souza | carlos@exemplo.com | (84) 99999-2000 | Atendente |
| 3 | Maria Costa | maria@exemplo.com | (84) 99999-3000 | Administrador |

Esses registros permitem visualizar as opções de cada perfil sem utilizar contas reais. A aplicação inicia no perfil da cliente Ana Silva, e os demais perfis podem ser escolhidos no botão de usuário do painel.

### 3.3. Ônibus simulados

| ID | Placa | Modelo | Capacidade |
| --- | --- | --- | --- |
| 1 | ABC-1234 | Marcopolo Viaggio | 40 lugares |
| 2 | DEF-5678 | Mercedes-Benz | 32 lugares |

Os veículos foram incluídos para representar a frota e para relacionar cada viagem à sua capacidade de passageiros. As placas e demais dados são fictícios.

### 3.4. Rotas simuladas

| ID | Origem | Destino | Paradas |
| --- | --- | --- | --- |
| 1 | Caicó | Currais Novos | São José do Seridó e Cruzeta |
| 2 | Currais Novos | Natal | Santa Cruz |
| 3 | Natal | Caicó | Santa Cruz e Currais Novos |

As cidades foram escolhidas para criar exemplos de trajetos que se relacionam à região apresentada no documento de visão. As rotas e paradas são exemplos para a interface, não uma afirmação de que esses serviços ou itinerários sejam operados na realidade.

### 3.5. Viagens simuladas

| ID | Rota | Ônibus | Data | Partida | Chegada prevista | Status | Motivo |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 — Caicó → Currais Novos | 1 — Marcopolo Viaggio | 15/01/2027 | 07:00 | 09:00 | Normal | Não informado |
| 2 | 2 — Currais Novos → Natal | 2 — Mercedes-Benz | 15/01/2027 | 10:00 | 13:30 | Atrasada | Manutenção do veículo |
| 3 | 3 — Natal → Caicó | 1 — Marcopolo Viaggio | 16/01/2027 | 14:00 | 19:00 | Normal | Não informado |

As viagens utilizam datas e horários fixos e fictícios. A viagem atrasada foi incluída para que a interface também apresente um exemplo de situação diferente de normal. Nos registros sem motivo, o campo é armazenado como texto vazio.

### 3.6. Passagens simuladas

| ID | Viagem | Passageiro | Telefone | Poltrona | Status | Compra | Cliente | Atendente |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 — Caicó → Currais Novos | Ana Silva | (84) 99999-1000 | 1 | Ativa | 01/12/2026 | 1 — Ana Silva | Não informado |
| 2 | 2 — Currais Novos → Natal | José Alves | (84) 99999-4000 | 1 | Ativa | 02/12/2026 | Não informado | 2 — Carlos Souza |

A primeira passagem demonstra uma compra vinculada a um cliente. A segunda demonstra um registro associado ao atendente, com os dados do passageiro, mas sem uma conta de cliente vinculada. Como as passagens pertencem a viagens diferentes, a poltrona 1 pode aparecer em ambas.

A quantidade de lugares livres é calculada a partir da capacidade do ônibus menos as passagens ativas da viagem. Com os dados iniciais, a viagem 1 apresenta **39 lugares livres**, a viagem 2 apresenta **31 lugares livres** e a viagem 3 apresenta **40 lugares livres**.

### 3.7. Notificações simuladas

A entidade `Notificacao` foi definida com os campos necessários para representar um aviso, mas a lista inicial de notificações está vazia. Por isso, a tela do cliente apresenta uma mensagem informando que não há notificações. Nesta versão da interface, o registro de ocorrências está desabilitado e não gera novos avisos.

## 4. Decisões de design e layout

Para o design, a aplicação foi organizada de forma semelhante a um **sistema de gestão**, em vez de apresentar apenas uma sequência de telas isoladas. A ideia foi deixar visíveis as informações e opções mais relevantes para cada perfil, seguindo a descrição do sistema no documento de visão.

O painel utiliza um menu lateral com as opções disponíveis para o perfil selecionado. No canto superior, um botão de usuário permite alternar entre os três perfis simulados. Em telas menores, o menu pode ser aberto e fechado, permitindo o uso em celulares sem manter a barra lateral permanentemente visível.

Na visão geral, os dados são apresentados em cartões de resumo, como quantidade de viagens cadastradas, passagens ativas e viagens com atraso. Para o cliente, também há uma área com suas viagens associadas a passagens ativas. As listas apresentam informações agrupadas por registro, e o cartão de viagem pode ser selecionado para abrir seus detalhes.

O administrador tem acesso às listas e aos formulários de viagens, funcionários, frota e rotas. O atendente encontra as viagens, os campos previstos para registrar ocorrências e a consulta de passagens. O cliente visualiza as viagens, suas passagens e a área de notificações. Os formulários foram construídos para demonstrar quais informações serão necessárias, mesmo que a gravação ainda não esteja disponível.

Também foram considerados os requisitos de usabilidade, acessibilidade e identidade visual descritos no documento de visão. A interface utiliza textos legíveis, botões com áreas de toque amplas, contraste entre as regiões da página e mensagens que identificam as ações disponíveis. O azul e o branco predominam no painel, enquanto o vermelho aparece em situações que precisam de atenção, mantendo como referência as cores principais da empresa. Essas escolhas procuram facilitar o acesso para pessoas de diferentes idades e níveis de experiência; a acessibilidade ainda precisa ser avaliada com usuários e ferramentas específicas.

## 5. Implementação das telas e da navegação

A navegação foi organizada com **Expo Router**, permitindo separar as telas em arquivos dentro de `src/app`. O painel compartilhado apresenta o menu e a seleção de perfil, enquanto a **Context API** disponibiliza os dados simulados às telas.

Para construir as listas e interações, foram utilizados componentes estudados nas aulas, como `FlatList`, `SectionList` e `Pressable`. As viagens e notificações são apresentadas em listas; as passagens são agrupadas por situação; e os botões e cartões interativos utilizam componentes de pressão. Essas escolhas ajudam a manter a organização das informações e o código compreensível para o desenvolvimento do projeto.

As buscas locais por viagem e por cadastros, a navegação e a troca de perfil funcionam na interface. Os campos dos formulários aceitam digitação, mas **salvar, excluir, desativar, registrar passagem, alterar ou cancelar viagem e cancelar passagem estão desabilitados** nesta etapa. Existem funções internas de simulação no contexto, mas essas ações não estão conectadas aos controles desabilitados da interface.

## 6. Execução e verificação

Na pasta do projeto, execute `npm install` e depois `npm start`; abra o QR code no Expo Go ou use as opções do terminal para Android, iOS ou web. Use o botão de perfil no canto superior para explorar as telas de cada usuário.
