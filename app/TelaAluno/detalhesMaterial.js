
import React, { useCallback, useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { TelaBase, UI } from "../../components/Helpers";
import { buscarProdutos } from "../../services/api";

const linksAluno = [
    ["Início", "/TelaAluno/inicio"],
    ["Inventário", "/TelaAluno/inventario"],
    ["Solicitar empréstimo", "/TelaAluno/solicitarEmprestimo"],
    ["Meus empréstimos", "/TelaAluno/meusEmprestimos"],
    ["Histórico", "/TelaAluno/historico"]
];

export default function DetalhesMaterial() {
    const router = useRouter();
    const { idProduto } = useLocalSearchParams();

    const [produto, setProduto] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);
    const [erro, setErro] = useState("");

    const carregarProduto = useCallback(async (atualizacao = false) => {
        try {
            if (atualizacao) {
                setAtualizando(true);
            } else {
                setCarregando(true);
            }

            setErro("");

            const dados = await buscarProdutos();

            const encontrado = dados.find(
                item => String(item.idProduto) === String(idProduto)
            );

            if (!encontrado) {
                setProduto(null);
                setErro("Material não encontrado.");
                return;
            }

            setProduto(encontrado);

        } catch (erro) {
            setErro("Não foi possível carregar os detalhes do material.");
        } finally {
            setCarregando(false);
            setAtualizando(false);
        }
    }, [idProduto]);

    useEffect(() => {
        carregarProduto();
    }, [carregarProduto]);

    const CampoDetalhe = ({ titulo, valor }) => (
        <View style={{
            marginBottom: 15,
            paddingBottom: 12,
            borderBottomWidth: 1,
            borderBottomColor: "#EEEEEE"
        }}>
            <Text style={{
                color: UI.muted,
                fontSize: 11,
                marginBottom: 5
            }}>
                {titulo}
            </Text>

            <Text style={{
                color: UI.ink,
                fontSize: 14,
                fontWeight: "600"
            }}>
                {valor === null || valor === undefined || valor === ""
                    ? "Não informado"
                    : String(valor)}
            </Text>
        </View>
    );

    return (
        <TelaBase
            title="Detalhes do material"
            subtitle="Informações completas do produto selecionado."
            links={linksAluno}
        >
            <View style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                marginBottom: 10
            }}>
                <TouchableOpacity
                    onPress={() => carregarProduto(true)}
                    disabled={atualizando}
                    style={{ padding: 8 }}
                >
                    <Text style={{ color: UI.red, fontSize: 23 }}>
                        {atualizando ? "..." : "↻"}
                    </Text>
                </TouchableOpacity>
            </View>

            {carregando ? (
                <ActivityIndicator size="large" color={UI.red} />
            ) : erro ? (
                <View style={{ alignItems: "center", padding: 20 }}>
                    <Text style={{
                        color: UI.red,
                        textAlign: "center",
                        marginBottom: 15
                    }}>
                        {erro}
                    </Text>

                    <TouchableOpacity onPress={() => carregarProduto()}>
                        <Text style={{ color: UI.red, fontWeight: "700" }}>
                            Tentar novamente
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : produto && (
                <>
                    <View style={UI.card}>
                        <Text style={{
                            color: UI.red,
                            fontSize: 11,
                            fontWeight: "800",
                            marginBottom: 8
                        }}>
                            MATERIAL #{produto.idProduto}
                        </Text>

                        <Text style={{
                            color: UI.ink,
                            fontSize: 21,
                            fontWeight: "800",
                            marginBottom: 8
                        }}>
                            {produto.nome}
                        </Text>

                        <Text style={{
                            color: UI.muted,
                            fontSize: 12
                        }}>
                            {produto.descricao || "Sem descrição cadastrada."}
                        </Text>
                    </View>

                    <Text style={UI.h2}>Informações gerais</Text>

                    <View style={UI.card}>
                        <CampoDetalhe titulo="Nome" valor={produto.nome} />
                        <CampoDetalhe titulo="Descrição" valor={produto.descricao} />
                        <CampoDetalhe titulo="Código QR" valor={produto.codigoQR} />
                        <CampoDetalhe titulo="Categoria" valor={produto.categoria} />
                        <CampoDetalhe titulo="Tipo de controle" valor={produto.tipoControle} />
                        <CampoDetalhe titulo="Unidade de medida" valor={produto.unidadeMedida} />
                        <CampoDetalhe titulo="Estado de conservação" valor={produto.estadoConservacao} />
                    </View>

                    <Text style={UI.h2}>Estoque</Text>

                    <View style={UI.card}>
                        <CampoDetalhe titulo="Quantidade total" valor={produto.quantidadeTotal} />
                        <CampoDetalhe titulo="Quantidade disponível" valor={produto.quantidadeDisponivel} />
                        <CampoDetalhe titulo="Quantidade danificada" valor={produto.quantidadeDanificada} />
                        <CampoDetalhe titulo="Quantidade consumida" valor={produto.quantidadeConsumida} />
                        <CampoDetalhe titulo="Estoque mínimo" valor={produto.estoqueMinimo} />
                    </View>

                    <Text style={UI.h2}>Localização</Text>

                    <View style={UI.card}>
                        <CampoDetalhe titulo="Sala" valor={produto.sala?.nomeSala} />
                        <CampoDetalhe titulo="Código da sala" valor={produto.sala?.codigoSala} />
                        <CampoDetalhe titulo="Localização" valor={produto.sala?.localizacao} />
                        <CampoDetalhe titulo="Descrição da sala" valor={produto.sala?.descricao} />
                    </View>

                    <Text style={UI.h2}>Cadastro</Text>

                    <View style={UI.card}>
                        <CampoDetalhe
                            titulo="Data de cadastro"
                            valor={produto.dataCadastro
                                ? new Date(produto.dataCadastro).toLocaleString("pt-BR")
                                : "Não informada"}
                        />
                    </View>
                </>
            )}

            <TouchableOpacity
                style={[UI.secondary, { marginTop: 10 }]}
                onPress={() => router.push("/TelaAluno/inventario")}
            >
                <Text style={UI.secondaryText}>
                    Voltar ao inventário
                </Text>
            </TouchableOpacity>
        </TelaBase>
    );
}
