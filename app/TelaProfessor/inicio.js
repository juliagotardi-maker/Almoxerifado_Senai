import React, { useEffect, useState } from "react";
import { TouchableOpacity, Text, View, ActivityIndicator, StyleSheet } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { buscarProdutos, buscarEmprestimos } from "../../services/api";
import InicioBase from "../../components/InicioBase";

export default function InicioProfessor() {
    const { usuario: professor } = useAuth();

    const [atualizando, setAtualizando] = useState(false);

    const [cards, setCards] = useState([
        { titulo: "Materiais disponíveis", valor: "..." },
        { titulo: "Empréstimos ativos", valor: "..." },
        { titulo: "Devoluções pendentes", valor: "..." }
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

            const emprestimosAtivos = listaEmprestimos.filter(emprestimo => {
                const status = emprestimo.status ?? emprestimo.Status;
                return status !== "Devolvido" && status !== "Cancelado";
            });

            const devolucoesPendentes = listaEmprestimos.filter(emprestimo => {
                const status = emprestimo.status ?? emprestimo.Status;
                const quantidade = Number(emprestimo.quantidade ?? emprestimo.Quantidade ?? 0);
                const devolvida = Number(emprestimo.quantidadeDevolvida ?? emprestimo.QuantidadeDevolvida ?? 0);

                return status !== "Cancelado" && quantidade > devolvida;
            });

            setCards([
                { titulo: "Materiais disponíveis", valor: String(materiaisDisponiveis) },
                { titulo: "Empréstimos ativos", valor: String(emprestimosAtivos.length).padStart(2, "0") },
                { titulo: "Devoluções pendentes", valor: String(devolucoesPendentes.length).padStart(2, "0") }
            ]);

        } catch (erro) {
            console.error("Erro ao carregar dados do início:", erro);
        } finally {
            setAtualizando(false);
        }
    }

    useEffect(() => {
        carregarDados();
    }, []);

    const usuario = {
        nome: professor?.nome ?? professor?.Nome ?? "Professor",
        cards,
        acoes: [
            {
                titulo: "Consultar inventário",
                descricao: "Veja os materiais disponíveis",
                icone: "▤",
                rota: "/TelaProfessor/inventario"
            },
            {
                titulo: "Solicitar empréstimo",
                descricao: "Solicite materiais para suas atividades",
                icone: "＋",
                rota: "/TelaProfessor/solicitarEmprestimo"
            },
            {
                titulo: "Conferir devoluções",
                descricao: "Acompanhe as devoluções pendentes",
                icone: "✓",
                rota: "/TelaProfessor/devolucoes"
            },
            {
                titulo: "Registrar ocorrências",
                descricao: "Registre problemas relacionados aos materiais",
                icone: "!",
                rota: "/TelaProfessor/ocorrencias"
            },
            {
                titulo: "Gerenciar salas",
                descricao: "Consulte e organize as salas",
                icone: "⌂",
                rota: "/TelaProfessor/salas"
            },
            {
                titulo: "Supervisionar movimentações",
                descricao: "Acompanhe as movimentações do estoque",
                icone: "⇄",
                rota: "/TelaProfessor/movimentacoes"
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
            >
                {atualizando ? (
                    <ActivityIndicator color="#FFFFFF" />
                ) : (
                    <Text style={Styles.textoBotao}>↻ Atualizar dados</Text>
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
        backgroundColor: "#E30613",
        padding: 14,
        borderRadius: 8,
        alignItems: "center",
        marginHorizontal: 20,
        marginVertical: 12
    },
    textoBotao: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "bold"
    }
});
