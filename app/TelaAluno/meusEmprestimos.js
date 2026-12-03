
import React, { useCallback, useEffect, useState } from "react";
import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext";
import { buscarEmprestimos, buscarProdutos, buscarSalas } from "../../services/api";
import { TelaBase, UI } from "../../components/Helpers";

export default function MeusEmprestimos() {
    const router = useRouter();
    const { usuario } = useAuth();

    const [emprestimos, setEmprestimos] = useState([]);
    const [produtos, setProdutos] = useState([]);
    const [salas, setSalas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);

    const idAluno = usuario?.idUsuario ?? usuario?.IdUsuario;

    const carregarDados = useCallback(async () => {
        try {
            const [dadosEmprestimos, dadosProdutos, dadosSalas] = await Promise.all([
                buscarEmprestimos(),
                buscarProdutos(),
                buscarSalas()
            ]);

            const listaEmprestimos = Array.isArray(dadosEmprestimos) ? dadosEmprestimos : [];
            const listaProdutos = Array.isArray(dadosProdutos) ? dadosProdutos : [];
            const listaSalas = Array.isArray(dadosSalas) ? dadosSalas : [];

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
    }, [idAluno]);

    useEffect(() => {
        if (idAluno != null) {
            carregarDados();
        } else {
            setCarregando(false);
        }
    }, [idAluno, carregarDados]);

    function atualizar() {
        setAtualizando(true);
        carregarDados();
    }

    function formatarData(data) {
        if (!data) return "Não informada";

        const dataConvertida = new Date(data);

        if (isNaN(dataConvertida.getTime())) return "Não informada";

        return dataConvertida.toLocaleDateString("pt-BR", { timeZone: "UTC" });
    }

    function obterProduto(emprestimo) {
        const idProduto = emprestimo.idProduto ?? emprestimo.IdProduto;

        return produtos.find(item =>
            Number(item.idProduto ?? item.IdProduto) === Number(idProduto)
        );
    }

    function obterSala(emprestimo) {
        const idSala = emprestimo.idSalaDestino ?? emprestimo.IdSalaDestino;

        return salas.find(item =>
            Number(item.idSala ?? item.IdSala) === Number(idSala)
        );
    }

    function obterSituacao(emprestimo) {
        const status = String(emprestimo.status ?? emprestimo.Status ?? "").toLowerCase();

        if (status === "devolvido") {
            return { texto: "Devolvido", cor: "#26723A" };
        }

        if (status === "cancelado") {
            return { texto: "Cancelado", cor: "#777777" };
        }

        const quantidade = Number(emprestimo.quantidade ?? emprestimo.Quantidade ?? 0);
        const devolvida = Number(emprestimo.quantidadeDevolvida ?? emprestimo.QuantidadeDevolvida ?? 0);
        const consumida = Number(emprestimo.quantidadeConsumida ?? emprestimo.QuantidadeConsumida ?? 0);
        const pendente = Number(emprestimo.quantidadePendente ?? emprestimo.QuantidadePendente ?? (quantidade - devolvida - consumida));

        const data = new Date(emprestimo.dataPrevistaDevolucao ?? emprestimo.DataPrevistaDevolucao);
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        if (pendente > 0 && !isNaN(data.getTime()) && data < hoje) {
            return { texto: "Em atraso", cor: "#C62828" };
        }

        return { texto: "Ativo", cor: "#26723A" };
    }

    return (
        <TelaBase title="Meus empréstimos" subtitle="Acompanhe os materiais que estão sob sua responsabilidade.">
            <View style={styles.topo}>
                <Text style={UI.h2}>Empréstimos registrados</Text>

                <TouchableOpacity onPress={atualizar} style={styles.atualizar} disabled={atualizando}>
                    {atualizando ? (
                        <ActivityIndicator size="small" color="#777777" />
                    ) : (
                        <Text style={styles.iconeAtualizar}>↻</Text>
                    )}
                </TouchableOpacity>
            </View>

            {carregando ? (
                <ActivityIndicator size="large" color="#E30613" style={{ marginTop: 30 }} />
            ) : emprestimos.length === 0 ? (
                <View style={UI.card}>
                    <Text style={styles.vazio}>Você ainda não possui empréstimos registrados.</Text>
                </View>
            ) : (
                emprestimos.map((emprestimo, index) => {
                    const produto = obterProduto(emprestimo);
                    const sala = obterSala(emprestimo);
                    const situacao = obterSituacao(emprestimo);

                    const nomeProduto = produto?.nome ?? produto?.Nome ?? emprestimo.nomeProduto ?? emprestimo.NomeProduto ?? "Material";
                    const quantidade = emprestimo.quantidade ?? emprestimo.Quantidade ?? 0;
                    const codigo = emprestimo.codigoEmprestimo ?? emprestimo.CodigoEmprestimo ?? emprestimo.idEmprestimo ?? emprestimo.IdEmprestimo ?? index + 1;
                    const nomeSala = sala ? `${sala.nomeSala ?? sala.NomeSala ?? "Sala"} - ${sala.codigoSala ?? sala.CodigoSala ?? ""}` : "Não informada";
                    const data = emprestimo.dataPrevistaDevolucao ?? emprestimo.DataPrevistaDevolucao;

                    return (
                        <View key={String(codigo)} style={UI.card}>
                            <View style={styles.linha}>
                                <Text style={styles.nome}>{nomeProduto}</Text>
                                <Text style={[styles.status, { color: situacao.cor }]}>
                                    {situacao.texto}
                                </Text>
                            </View>

                            <Text style={styles.detalhe}>Código: {codigo}</Text>
                            <Text style={styles.detalhe}>Quantidade: {quantidade}</Text>
                            <Text style={styles.detalhe}>Sala de destino: {nomeSala}</Text>
                            <Text style={styles.detalhe}>Devolução prevista: {formatarData(data)}</Text>
                        </View>
                    );
                })
            )}

            <TouchableOpacity style={styles.botaoVoltar} onPress={() => router.replace("/TelaAluno/inicio")}>
                <Text style={styles.textoBotao}>Voltar ao início</Text>
            </TouchableOpacity>
        </TelaBase>
    );
}

const styles = StyleSheet.create({
    topo: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12
    },
    atualizar: {
        paddingHorizontal: 10,
        paddingVertical: 5
    },
    iconeAtualizar: {
        fontSize: 23,
        color: "#777777"
    },
    linha: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8
    },
    nome: {
        fontSize: 14,
        fontWeight: "800",
        color: UI.ink,
        flex: 1
    },
    status: {
        fontSize: 11,
        fontWeight: "800"
    },
    detalhe: {
        fontSize: 11,
        color: UI.muted,
        marginTop: 7
    },
    vazio: {
        fontSize: 13,
        color: UI.muted,
        textAlign: "center",
        paddingVertical: 12
    },
    botaoVoltar: {
        backgroundColor: "#E30613",
        padding: 13,
        borderRadius: 8,
        alignItems: "center",
        marginTop: 12,
        marginBottom: 20
    },
    textoBotao: {
        color: "#FFFFFF",
        fontWeight: "700",
        fontSize: 13
    }
});
