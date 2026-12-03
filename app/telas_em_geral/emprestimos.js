
import React, { useCallback, useEffect, useState } from "react";
import { Text, View, TouchableOpacity, ActivityIndicator, StyleSheet } from "react-native";
import { TelaBase, UI } from "../../components/Helpers";
import { useAuth } from "../../context/AuthContext";
import { buscarEmprestimos, buscarProdutos, buscarSalas } from "../../services/api";

export default function MeusEmprestimos() {
    const { usuario: aluno } = useAuth();
    const [emprestimos, setEmprestimos] = useState([]);
    const [produtos, setProdutos] = useState([]);
    const [salas, setSalas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);

    const carregarDados = useCallback(async () => {
        try {
            setAtualizando(true);

            const [dadosEmprestimos, dadosProdutos, dadosSalas] = await Promise.all([
                buscarEmprestimos(),
                buscarProdutos(),
                buscarSalas()
            ]);

            const listaEmprestimos = Array.isArray(dadosEmprestimos) ? dadosEmprestimos : [];
            const listaProdutos = Array.isArray(dadosProdutos) ? dadosProdutos : [];
            const listaSalas = Array.isArray(dadosSalas) ? dadosSalas : [];

            const idAluno = aluno?.idUsuario ?? aluno?.IdUsuario;

            const meusEmprestimos = listaEmprestimos.filter(item =>
                Number(item.idUsuario ?? item.IdUsuario) === Number(idAluno)
            );

            setEmprestimos(meusEmprestimos);
            setProdutos(listaProdutos);
            setSalas(listaSalas);
        } catch (erro) {
            console.error("Erro ao carregar empréstimos:", erro);
        } finally {
            setCarregando(false);
            setAtualizando(false);
        }
    }, [aluno]);

    useEffect(() => {
        if (aluno?.idUsuario ?? aluno?.IdUsuario) {
            carregarDados();
        }
    }, [aluno, carregarDados]);

    function buscarNomeProduto(idProduto) {
        const produto = produtos.find(item =>
            Number(item.idProduto ?? item.IdProduto) === Number(idProduto)
        );

        return produto?.nomeProduto ?? produto?.NomeProduto ?? produto?.nome ?? produto?.Nome ?? "Material não identificado";
    }

    function buscarNomeSala(idSala) {
        const sala = salas.find(item =>
            Number(item.idSala ?? item.IdSala) === Number(idSala)
        );

        if (!sala) return "Sala não identificada";

        const nome = sala.nomeSala ?? sala.NomeSala ?? "Sala";
        const codigo = sala.codigoSala ?? sala.CodigoSala ?? "";

        return codigo ? `${nome} - ${codigo}` : nome;
    }

    function formatarData(data) {
        if (!data) return "Não informada";

        const dataConvertida = new Date(data);

        if (isNaN(dataConvertida.getTime())) return "Não informada";

        return dataConvertida.toLocaleDateString("pt-BR");
    }

    function obterSituacao(item) {
        const status = String(item.status ?? item.Status ?? "").toLowerCase();
        const quantidade = Number(item.quantidade ?? item.Quantidade ?? 0);
        const devolvida = Number(item.quantidadeDevolvida ?? item.QuantidadeDevolvida ?? 0);
        const pendente = Number(
            item.quantidadePendente ??
            item.QuantidadePendente ??
            (quantidade - devolvida)
        );

        if (status === "cancelado") {
            return { texto: "Cancelado", cor: "#777777" };
        }

        if (status === "devolvido" || pendente <= 0) {
            return { texto: "Devolvido", cor: "#26723A" };
        }

        const dataPrevista = new Date(
            item.dataPrevistaDevolucao ?? item.DataPrevistaDevolucao
        );

        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        if (!isNaN(dataPrevista.getTime())) {
            dataPrevista.setHours(0, 0, 0, 0);

            if (dataPrevista < hoje) {
                return { texto: "Em atraso", cor: "#B42318" };
            }
        }

        return { texto: "Ativo", cor: "#26723A" };
    }

    return (
        <TelaBase title="Meus empréstimos" subtitle="Acompanhe os materiais registrados em seu nome.">
            <View style={styles.topo}>
                <Text style={UI.h2}>Empréstimos registrados</Text>

                <TouchableOpacity onPress={carregarDados} style={styles.botaoAtualizar} disabled={atualizando}>
                    {atualizando
                        ? <ActivityIndicator size="small" color={UI.ink} />
                        : <Text style={styles.textoAtualizar}>↻</Text>
                    }
                </TouchableOpacity>
            </View>

            {carregando ? (
                <View style={styles.estado}>
                    <ActivityIndicator size="large" color="#E30613" />
                    <Text style={styles.textoEstado}>Carregando empréstimos...</Text>
                </View>
            ) : emprestimos.length === 0 ? (
                <View style={[UI.card, styles.vazio]}>
                    <Text style={styles.textoVazio}>Nenhum empréstimo encontrado.</Text>
                    <Text style={styles.descricaoVazio}>
                        Quando você realizar um empréstimo, ele aparecerá aqui.
                    </Text>
                </View>
            ) : (
                emprestimos.map((item, index) => {
                    const idProduto = item.idProduto ?? item.IdProduto;
                    const idSalaDestino = item.idSalaDestino ?? item.IdSalaDestino;
                    const quantidade = Number(item.quantidade ?? item.Quantidade ?? 0);
                    const devolvida = Number(item.quantidadeDevolvida ?? item.QuantidadeDevolvida ?? 0);
                    const pendente = Math.max(0, quantidade - devolvida);
                    const situacao = obterSituacao(item);

                    return (
                        <View key={item.idEmprestimo ?? item.IdEmprestimo ?? index} style={UI.card}>
                            <View style={styles.linha}>
                                <Text style={styles.nomeMaterial}>
                                    {buscarNomeProduto(idProduto)}
                                </Text>

                                <Text style={[styles.status, { color: situacao.cor }]}>
                                    {situacao.texto}
                                </Text>
                            </View>

                            <View style={styles.informacoes}>
                                <Text style={styles.informacao}>
                                    Quantidade: <Text style={styles.valor}>{quantidade}</Text>
                                </Text>

                                <Text style={styles.informacao}>
                                    Quantidade pendente: <Text style={styles.valor}>{pendente}</Text>
                                </Text>

                                <Text style={styles.informacao}>
                                    Sala de destino: <Text style={styles.valor}>{buscarNomeSala(idSalaDestino)}</Text>
                                </Text>

                                <Text style={styles.informacao}>
                                    Data do empréstimo: <Text style={styles.valor}>
                                        {formatarData(item.dataEmprestimo ?? item.DataEmprestimo)}
                                    </Text>
                                </Text>

                                <Text style={styles.informacao}>
                                    Previsão de devolução: <Text style={styles.valor}>
                                        {formatarData(item.dataPrevistaDevolucao ?? item.DataPrevistaDevolucao)}
                                    </Text>
                                </Text>
                            </View>
                        </View>
                    );
                })
            )}
        </TelaBase>
    );
}

const styles = StyleSheet.create({
    topo: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12
    },
    botaoAtualizar: {
        paddingHorizontal: 10,
        paddingVertical: 4
    },
    textoAtualizar: {
        fontSize: 25,
        color: "#555555"
    },
    estado: {
        alignItems: "center",
        padding: 30
    },
    textoEstado: {
        marginTop: 10,
        color: "#777777",
        fontSize: 13
    },
    vazio: {
        alignItems: "center",
        paddingVertical: 25
    },
    textoVazio: {
        fontSize: 15,
        fontWeight: "700",
        color: "#333333"
    },
    descricaoVazio: {
        fontSize: 12,
        color: "#777777",
        marginTop: 7,
        textAlign: "center"
    },
    linha: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8
    },
    nomeMaterial: {
        flex: 1,
        fontSize: 14,
        fontWeight: "800",
        color: UI.ink
    },
    status: {
        fontSize: 11,
        fontWeight: "700"
    },
    informacoes: {
        marginTop: 12,
        gap: 7
    },
    informacao: {
        fontSize: 12,
        color: UI.muted
    },
    valor: {
        color: UI.ink,
        fontWeight: "600"
    }
});
