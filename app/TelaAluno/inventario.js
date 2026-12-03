
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { TelaBase, UI } from "../../components/Helpers";
import { buscarProdutos } from "../../services/api";

const linksAluno = [
    ["Início", "/TelaAluno/inicio"],
    ["Inventário", "/TelaAluno/inventario"],
    ["Solicitar empréstimo", "/TelaAluno/solicitarEmprestimo"],
    ["Meus empréstimos", "/TelaAluno/meusEmprestimos"],
    ["Histórico", "/TelaAluno/historico"]
];

export default function Inventario() {
    const router = useRouter();

    const [produtos, setProdutos] = useState([]);
    const [busca, setBusca] = useState("");
    const [categoria, setCategoria] = useState("Todas");
    const [carregando, setCarregando] = useState(true);
    const [atualizando, setAtualizando] = useState(false);
    const [erro, setErro] = useState("");

    const carregarProdutos = useCallback(async (atualizacao = false) => {
        try {
            if (atualizacao) {
                setAtualizando(true);
            } else {
                setCarregando(true);
            }

            setErro("");

            const dados = await buscarProdutos();
            setProdutos(Array.isArray(dados) ? dados : []);

        } catch (erro) {
            setErro("Não foi possível carregar os produtos.");
        } finally {
            setCarregando(false);
            setAtualizando(false);
        }
    }, []);

    useEffect(() => {
        carregarProdutos();
    }, [carregarProdutos]);

    const categorias = useMemo(() => {
        const existentes = produtos
            .map(produto => produto.categoria)
            .filter(Boolean);

        return ["Todas", ...new Set(existentes)];
    }, [produtos]);

    const lista = useMemo(() => {
        return produtos.filter(produto => {
            const nome = String(produto.nome ?? "").toLowerCase();
            const codigo = String(produto.codigoQR ?? "").toLowerCase();
            const termo = busca.toLowerCase();

            return (
                (nome.includes(termo) || codigo.includes(termo)) &&
                (categoria === "Todas" || produto.categoria === categoria)
            );
        });
    }, [produtos, busca, categoria]);

    return (
        <TelaBase
            title="Inventário"
            subtitle="Consulte, pesquise e filtre os materiais cadastrados."
            links={linksAluno}
        >
            <View style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                marginBottom: 10
            }}>
                <TouchableOpacity
                    onPress={() => carregarProdutos(true)}
                    disabled={atualizando}
                    style={{ padding: 8 }}
                >
                    <Text style={{ color: UI.red, fontSize: 23 }}>
                        {atualizando ? "..." : "↻"}
                    </Text>
                </TouchableOpacity>
            </View>

            <TextInput
                style={UI.input}
                value={busca}
                onChangeText={setBusca}
                placeholder="Buscar por nome ou código..."
            />

            <View style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 9,
                marginVertical: 16
            }}>
                {categorias.map(c => (
                    <TouchableOpacity
                        key={c}
                        onPress={() => setCategoria(c)}
                        style={{
                            backgroundColor: categoria === c ? UI.red : UI.pale,
                            paddingHorizontal: 13,
                            paddingVertical: 11,
                            borderRadius: 10
                        }}
                    >
                        <Text style={{
                            fontSize: 11,
                            color: categoria === c ? "#FFFFFF" : UI.red,
                            fontWeight: "700"
                        }}>
                            {c}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {carregando ? (
                <ActivityIndicator size="large" color={UI.red} />
            ) : erro ? (
                <View style={{ alignItems: "center", padding: 18 }}>
                    <Text style={{ color: UI.red, marginBottom: 12 }}>
                        {erro}
                    </Text>

                    <TouchableOpacity onPress={() => carregarProdutos()}>
                        <Text style={{ color: UI.red, fontWeight: "700" }}>
                            Tentar novamente
                        </Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <>
                    <Text style={UI.h2}>
                        {lista.length} materiais encontrados
                    </Text>

                    {lista.map(m => {
                        const quantidade = Number(m.quantidadeDisponivel ?? 0);
                        const estoqueMinimo = Number(m.estoqueMinimo ?? 0);

                        const status = quantidade === 0
                            ? "Indisponível"
                            : quantidade <= estoqueMinimo
                                ? "Estoque baixo"
                                : "Disponível";

                        const corStatus = quantidade === 0 || quantidade <= estoqueMinimo
                            ? UI.red
                            : "#26723A";

                        return (
                            <TouchableOpacity
                                key={m.idProduto}
                                style={UI.card}
                                activeOpacity={0.75}
                                onPress={() => router.push({
                                    pathname: "/TelaAluno/detalhesMaterial",
                                    params: {
                                        idProduto: String(m.idProduto)
                                    }
                                })}
                            >
                                <View style={UI.row}>
                                    <Text style={{
                                        fontWeight: "800",
                                        color: UI.ink,
                                        flex: 1
                                    }}>
                                        {m.nome}
                                    </Text>

                                    <Text style={{
                                        fontSize: 11,
                                        color: UI.red,
                                        fontWeight: "700"
                                    }}>
                                        Ver detalhes ›
                                    </Text>
                                </View>

                                <Text style={{
                                    fontSize: 11,
                                    color: UI.muted,
                                    marginTop: 8
                                }}>
                                    {m.codigoQR} • {m.categoria}
                                </Text>

                                <View style={[UI.row, { marginTop: 12 }]}>
                                    <Text style={{ fontSize: 12, color: UI.ink }}>
                                        Quantidade: {quantidade} {m.unidadeMedida ?? ""}
                                    </Text>

                                    <Text style={{
                                        fontSize: 11,
                                        color: corStatus,
                                        fontWeight: "700"
                                    }}>
                                        {status}
                                    </Text>
                                </View>

                                <Text style={{
                                    fontSize: 11,
                                    color: UI.muted,
                                    marginTop: 7
                                }}>
                                    Localização: {m.sala?.localizacao ?? "Não informada"}
                                </Text>

                                <Text style={{
                                    fontSize: 11,
                                    color: UI.muted,
                                    marginTop: 4
                                }}>
                                    Sala: {m.sala?.nomeSala ?? "Não informada"}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}

                    {lista.length === 0 && (
                        <Text style={{
                            color: UI.muted,
                            marginTop: 15,
                            textAlign: "center"
                        }}>
                            Nenhum material encontrado.
                        </Text>
                    )}
                </>
            )}
        </TelaBase>
    );
}
            