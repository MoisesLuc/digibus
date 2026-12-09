import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Botao, Cabecalho, Campo, Cartao, estilos, Etiqueta } from '../componentes';
import { useDigiBus } from '../contexto';
import { onibus, rotas } from '../dados';

type TipoCadastro = 'funcionarios' | 'onibus' | 'rotas';
type ItemCadastro = {
  id: string | number;
  titulo: string;
  detalhe: string;
  info: string;
  status: string;
};

const titulosCadastro: Record<TipoCadastro, string> = {
  funcionarios: 'Funcionários',
  onibus: 'Frota',
  rotas: 'Rotas',
};

const nomesCadastro: Record<TipoCadastro, string> = {
  funcionarios: 'funcionário',
  onibus: 'ônibus',
  rotas: 'rota',
};

export default function Cadastros() {
  const { tipo } = useLocalSearchParams<{ tipo: string }>();
  const { usuario, usuarios } = useDigiBus();
  const [buscas, setBuscas] = useState<Record<TipoCadastro, string>>({
    funcionarios: '',
    onibus: '',
    rotas: '',
  });

  if (!usuario || usuario.perfil !== 'administrador') {
    return <Redirect href="/inicio" />;
  }

  if (tipo !== 'funcionarios' && tipo !== 'onibus' && tipo !== 'rotas') {
    return <Redirect href="/inicio" />;
  }

  const tipoCadastro: TipoCadastro = tipo;
  const busca = buscas[tipoCadastro];
  const titulo = titulosCadastro[tipoCadastro];
  const nome = nomesCadastro[tipoCadastro];
  let itens: ItemCadastro[];

  if (tipoCadastro === 'funcionarios') {
    itens = usuarios
      .filter(item => item.perfil !== 'cliente')
      .map(item => ({
        id: item.id,
        titulo: item.nome,
        detalhe: item.email,
        info: `${item.perfil} · ${item.telefone}`,
        status: item.ativo ? 'ativo' : 'inativo',
      }));
  } else if (tipoCadastro === 'onibus') {
    itens = onibus.map(item => ({
      id: item.id,
      titulo: item.modelo,
      detalhe: `Placa: ${item.placa}`,
      info: `${item.capacidade} lugares`,
      status: '',
    }));
  } else {
    itens = rotas.map(item => ({
      id: item.id,
      titulo: `${item.cidadeOrigem} → ${item.cidadeDestino}`,
      detalhe: `Paradas: ${item.paradas.join(', ') || 'Nenhuma'}`,
      info: '',
      status: '',
    }));
  }

  const lista = itens.filter(item =>
    `${item.titulo} ${item.detalhe} ${item.info}`
      .toLocaleLowerCase()
      .includes(busca.trim().toLocaleLowerCase()),
  );

  return (
    <FlatList
      key={tipo}
      style={estilos.pagina}
      contentContainerStyle={estilos.conteudo}
      data={lista}
      keyExtractor={item => String(item.id)}
      ListHeaderComponent={
        <>
          <Cabecalho
            titulo={titulo}
            descricao={`Consulte os dados de ${titulo.toLowerCase()} cadastrados no sistema.`}
            acao={
              <Botao
                titulo={`+ Cadastrar ${nome}`}
                aoPressionar={() =>
                  router.push({
                    pathname: '/formulario',
                    params: { tipo: tipoCadastro },
                  })
                }
              />
            }
          />

          <Cartao>
            <Campo
              rotulo={`Buscar em ${titulo.toLowerCase()}`}
              value={busca}
              onChangeText={texto =>
                setBuscas(anteriores => ({
                  ...anteriores,
                  [tipoCadastro]: texto,
                }))
              }
              placeholder="Digite para filtrar os registros"
            />
          </Cartao>
          <View style={estilos.cabecalho}>
            <Text style={estilos.subtitulo}>Registros</Text>
            <Text style={estilos.detalhe}>{lista.length} resultado(s)</Text>
          </View>
        </>
      }
      ListEmptyComponent={
        <Cartao>
          <Text style={estilos.detalhe}>Nenhum registro encontrado.</Text>
        </Cartao>
      }
      renderItem={({ item }) => (
        <View
          style={[
            estilos.linhaLista,
            { backgroundColor: '#fff', borderWidth: 1, borderRadius: 7 },
          ]}
        >
          <View style={[estilos.colunaLista, { flexBasis: 240 }]}>
            <Text style={estilos.destaque}>{item.titulo}</Text>
            <Text style={estilos.detalhe}>{item.detalhe}</Text>
          </View>
          <View style={estilos.colunaLista}>
            <Text style={estilos.texto}>{item.info}</Text>
          </View>
          {item.status ? <Etiqueta texto={item.status} /> : null}
          <View style={estilos.linha}>
            <Botao
              titulo="Editar"
              secundario
              aoPressionar={() =>
                router.push({
                  pathname: '/formulario',
                  params: { tipo: tipoCadastro, id: String(item.id) },
                })
              }
            />
            <Botao
              titulo={tipo === 'funcionarios' ? 'Desativar' : 'Excluir'}
              secundario
              desabilitado
            />
          </View>
        </View>
      )}
    />
  );
}
