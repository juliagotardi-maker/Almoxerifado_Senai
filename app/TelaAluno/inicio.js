
import React, { useEffect, useState } from "react";
import { TouchableOpacity, Text, View, ActivityIndicator, StyleSheet } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { buscarProdutos, buscarEmprestimos } from "../../services/api";
import InicioBase from "../../components/InicioBase";

export default function InicioAluno() {
    const { usuario: aluno } = useAuth();
    const [atualizando, setAtualizando] = useState(false);
    const [cards, setCards] = useState([
        { titulo: "Materiais disponíveis", valor: "..." },
        { titulo: "Meus empréstimos", valor: "..." },
        { titulo: "Itens em atraso", valor: "..." }
    ]);

    async function carregarDados() {
        try {
            setAtualizando(true);

            const [produtos, emprestimos] = await Promise.all([
                buscarProdutos(),
                buscarEmprestimos()
            ]);

            const listaProdutos = Array.isArray(produtos) ? produtos : [produtos];
            const listaEmprestimos = Array.isArray(emprestimos) ? emprestimos : [emprestimos];

            const materiaisDisponiveis = listaProdutos.reduce(
                (total, produto) => total + Number(produto.quantidadeDisponivel ?? produto.QuantidadeDisponivel ?? 0),
                0
            );

            const idAluno = aluno?.idUsuario ?? aluno?.IdUsuario;

            const meusEmprestimos = listaEmprestimos.filter(
                emprestimo => Number(emprestimo.idUsuario ?? emprestimo.IdUsuario) === Number(idAluno)
            );

            const emprestimosAtivos = meusEmprestimos.filter(emprestimo => {
                const status = String(emprestimo.status ?? emprestimo.Status ?? "").toLowerCase();
                return status !== "devolvido" && status !== "cancelado";
            });

            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);

            const itensEmAtraso = meusEmprestimos.filter(emprestimo => {
                const status = String(emprestimo.status ?? emprestimo.Status ?? "").toLowerCase();
                const dataDevolucao = new Date(emprestimo.dataPrevistaDevolucao ?? emprestimo.DataPrevistaDevolucao);
                const quantidade = Number(emprestimo.quantidade ?? emprestimo.Quantidade ?? 0);
                const devolvida = Number(emprestimo.quantidadeDevolvida ?? emprestimo.QuantidadeDevolvida ?? 0);
                const consumida = Number(emprestimo.quantidadeConsumida ?? emprestimo.QuantidadeConsumida ?? 0);
                const pendente = Number(emprestimo.quantidadePendente ?? emprestimo.QuantidadePendente ?? (quantidade - devolvida - consumida));

                return status !== "devolvido" &&
                    status !== "cancelado" &&
                    pendente > 0 &&
                    !isNaN(dataDevolucao.getTime()) &&
                    dataDevolucao < hoje;
            });

            setCards([
                { titulo: "Materiais disponíveis", valor: String(materiaisDisponiveis) },
                { titulo: "Meus empréstimos", valor: String(emprestimosAtivos.length).padStart(2, "0") },
                { titulo: "Itens em atraso", valor: String(itensEmAtraso.length).padStart(2, "0") }
            ]);
        } catch (erro) {
            console.error("Erro ao carregar dados do início:", erro);
        } finally {
            setAtualizando(false);
        }
    }

    useEffect(() => {
        if (aluno?.idUsuario ?? aluno?.IdUsuario) {
            carregarDados();
        }
    }, [aluno]);

    const usuario = {
        nome: aluno?.nome ?? aluno?.Nome ?? "Aluno",
        cards,
        acoes: [
            {
                titulo: "Consultar inventário",
                descricao: "Veja os materiais disponíveis",
                icone: "▤",
                rota: "/TelaAluno/inventario"
            },
            {
                titulo: "Solicitar empréstimo",
                descricao: "Peça um material ao almoxarifado",
                icone: "＋",
                rota: "/TelaAluno/solicitarEmprestimo"
            },
            {
                titulo: "Meus empréstimos",
                descricao: "Acompanhe seus empréstimos",
                icone: "⇄",
                rota: "/TelaAluno/meusEmprestimos"
            },
            {
                titulo: "Itens em atraso",
                descricao: "Consulte materiais com devolução atrasada",
                icone: "!",
                rota: "/TelaAluno/itensEmAtraso"
            },
            {
                titulo: "Histórico",
                descricao: "Consulte suas movimentações",
                icone: "◷",
                rota: "/TelaAluno/historico"
            }
        ]
    };

    return (
        <View style={Styles.container}>
            <InicioBase usuario={usuario} />

            <TouchableOpacity
                style={Styles.botao}
                onPress={carregarDados}
                disabled={atualizando}
                activeOpacity={0.7}
            >
                {atualizando ? (
                    <ActivityIndicator color="#666666" />
                ) : (
                    <Text style={Styles.textoBotao}>↻</Text>
                )}
            </TouchableOpacity>
        </View>
    );
}

const Styles = StyleSheet.create({
    container: {
        flex: 1
    },
    botao: {
        backgroundColor: "transparent",
        width: 38,
        height: 38,
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "flex-end",
        marginHorizontal: 20,
        marginTop: -5,
        marginBottom: 5
    },
    textoBotao: {
        color: "#666666",
        fontSize: 26,
        fontWeight: "500"
    }
});
