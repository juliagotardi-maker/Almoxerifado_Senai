import React, { useEffect, useState } from "react";
import { TouchableOpacity, Text, View, ActivityIndicator, StyleSheet } from "react-native";
import { useAuth } from "../../context/AuthContext";
import { buscarProdutos, buscarEmprestimos } from "../../services/api";
import InicioBase from "../../components/InicioBase";

export default function InicioAdmin() {
    const { usuario: admin } = useAuth();

    const [atualizando, setAtualizando] = useState(false);

    const [cards, setCards] = useState([
        { titulo: "Total de empréstimos", valor: "..." },
        { titulo: "Total de itens bons", valor: "..." },
        { titulo: "Total de itens danificados", valor: "..." }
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

            const totalEmprestimos = listaEmprestimos.length;

            const totalItensBons = listaProdutos.reduce(
                (total, produto) => {
                    const quantidadeTotal = Number(produto.quantidadeTotal ?? produto.QuantidadeTotal ?? 0);
                    const quantidadeDanificada = Number(produto.quantidadeDanificada ?? produto.QuantidadeDanificada ?? 0);
                    const quantidadeConsumida = Number(produto.quantidadeConsumida ?? produto.QuantidadeConsumida ?? 0);

                    return total + Math.max(0, quantidadeTotal - quantidadeDanificada - quantidadeConsumida);
                },
                0
            );

            const totalItensDanificados = listaProdutos.reduce(
                (total, produto) => total + Number(produto.quantidadeDanificada ?? produto.QuantidadeDanificada ?? 0),
                0
            );

            setCards([
                { titulo: "Total de empréstimos", valor: String(totalEmprestimos).padStart(2, "0") },
                { titulo: "Total de itens bons", valor: String(totalItensBons) },
                { titulo: "Total de itens danificados", valor: String(totalItensDanificados) }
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
        nome: admin?.nome ?? admin?.Nome ?? "Administrador",

        cards,

        acoes: [
            {
                titulo: "Gerenciar inventário",
                descricao: "Consulte e controle os materiais cadastrados",
                icone: "▤",
                rota: "/TelaAdmin/inventario"
            },
            {
                titulo: "Leitor de QR Code",
                descricao: "Consulte materiais usando um código QR",
                icone: "▦",
                rota: "/TelaAdmin/leitorQR"
            },
            {
                titulo: "Cadastrar materiais",
                descricao: "Adicione novos itens ao estoque",
                icone: "＋",
                rota: "/TelaAdmin/produtos"
            },
            {
                titulo: "Controle de empréstimos",
                descricao: "Acompanhe retiradas e devoluções",
                icone: "⇄",
                rota: "/TelaAdmin/emprestimos"
            },
            {
                titulo: "Gerenciar usuários",
                descricao: "Consulte e administre os usuários",
                icone: "♙",
                rota: "/TelaAdmin/usuarios"
            },
            {
                titulo: "Gerenciar salas",
                descricao: "Organize os espaços do almoxarifado",
                icone: "⌂",
                rota: "/TelaAdmin/salas"
            },
            {
                titulo: "Relatórios gerais",
                descricao: "Consulte os dados do almoxarifado",
                icone: "▥",
                rota: "/TelaAdmin/relatorios"
            },
            {
                titulo: "Movimentações",
                descricao: "Supervisione as movimentações do estoque",
                icone: "◷",
                rota: "/TelaAdmin/movimentacoes"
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
