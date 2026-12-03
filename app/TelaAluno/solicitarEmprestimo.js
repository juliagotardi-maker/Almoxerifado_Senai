
import React, { useCallback, useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Platform, ScrollView, Modal } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { TelaBase } from "../../components/Helpers";
import { buscarProdutos, buscarSalas, criarEmprestimo } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const VERMELHO = "#E30613";
const VERMELHO_CLARO = "#FFF1F1";
const FUNDO = "#F5F5F5";
const TEXTO = "#333333";
const CINZA = "#777777";
const BORDA = "#E5E5E5";

export default function SolicitarEmprestimo() {
    const router = useRouter();
    const { usuario } = useAuth();

    const [produtos, setProdutos] = useState([]);
    const [salas, setSalas] = useState([]);
    const [produtoSelecionado, setProdutoSelecionado] = useState(null);
    const [salaSelecionada, setSalaSelecionada] = useState(null);
    const [quantidade, setQuantidade] = useState("1");
    const [pesquisa, setPesquisa] = useState("");
    const [data, setData] = useState(null);
    const [mostrarCalendario, setMostrarCalendario] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [enviando, setEnviando] = useState(false);
    const [alerta, setAlerta] = useState({
        visivel: false,
        titulo: "",
        mensagem: "",
        tipo: "erro"
    });

    function mostrarAlerta(titulo, mensagem, tipo = "erro") {
        setAlerta({ visivel: true, titulo, mensagem, tipo });
    }

    function fecharAlerta() {
        const sucesso = alerta.tipo === "sucesso";
        setAlerta({ ...alerta, visivel: false });

        if (sucesso) {
            router.replace("/TelaAluno/inicio");
        }
    }

    const carregarDados = useCallback(async () => {
        try {
            setCarregando(true);

            const [listaProdutos, listaSalas] = await Promise.all([
                buscarProdutos(),
                buscarSalas()
            ]);

            setProdutos(Array.isArray(listaProdutos) ? listaProdutos : []);
            setSalas(Array.isArray(listaSalas) ? listaSalas : []);
        } catch (erro) {
            console.log("ERRO AO CARREGAR DADOS:", erro);
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        carregarDados();
    }, [carregarDados]);

    const produtosFiltrados = produtos.filter(produto => {
        const nome = String(produto.nome ?? produto.Nome ?? "");
        const codigo = String(produto.codigoQR ?? produto.CodigoQR ?? "");
        const estoque = Number(produto.quantidadeDisponivel ?? produto.QuantidadeDisponivel ?? 0);

        return estoque > 0 && (
            nome.toLowerCase().includes(pesquisa.toLowerCase()) ||
            codigo.toLowerCase().includes(pesquisa.toLowerCase())
        );
    });

    const salasAtivas = salas.filter(sala =>
        String(sala.status ?? sala.Status ?? "").toLowerCase() === "ativa"
    );

    function formatarData(valor) {
        return valor ? valor.toLocaleDateString("pt-BR") : "";
    }

    function converterData(valor) {
        if (!valor) return null;

        const ano = valor.getFullYear();
        const mes = valor.getMonth() + 1;
        const dia = valor.getDate();

        const dataConvertida = new Date(ano, mes - 1, dia);
        const hoje = new Date();

        hoje.setHours(0, 0, 0, 0);

        if (dataConvertida < hoje) return null;

        return `${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}T23:59:59`;
    }

    function selecionarData(evento, dataSelecionada) {
        if (evento.type === "set" && dataSelecionada) {
            setData(dataSelecionada);
        }

        setMostrarCalendario(false);
    }

    function abrirCalendario() {
        if (Platform.OS === "android") {
            DateTimePickerAndroid.open({
                value: data || new Date(),
                mode: "date",
                display: "calendar",
                minimumDate: new Date(new Date().setHours(0, 0, 0, 0)),
                onChange: selecionarData
            });
        } else {
            setMostrarCalendario(true);
        }
    }

    async function finalizarEmprestimo() {
        if (!produtoSelecionado) {
            mostrarAlerta("Atenção", "Selecione um produto.");
            return;
        }

        if (!salaSelecionada) {
            mostrarAlerta("Atenção", "Selecione a sala de destino.");
            return;
        }

        if (!quantidade || !Number.isFinite(Number(quantidade)) || Number(quantidade) <= 0) {
            mostrarAlerta("Atenção", "Informe uma quantidade válida.");
            return;
        }

        const tipoControle = produtoSelecionado.tipoControle ?? produtoSelecionado.TipoControle;

        if (tipoControle === "Retornavel" && !Number.isInteger(Number(quantidade))) {
            mostrarAlerta("Atenção", "A quantidade desse produto deve ser um número inteiro.");
            return;
        }

        const estoque = Number(produtoSelecionado.quantidadeDisponivel ?? produtoSelecionado.QuantidadeDisponivel ?? 0);

        if (Number(quantidade) > estoque) {
            mostrarAlerta("Atenção", `Estoque disponível: ${estoque}.`);
            return;
        }

        const dataConvertida = converterData(data);

        if (!dataConvertida) {
            mostrarAlerta("Atenção", "Selecione uma data de devolução válida.");
            return;
        }

        const idUsuario = usuario?.idUsuario ?? usuario?.IdUsuario;
        const idProduto = produtoSelecionado.idProduto ?? produtoSelecionado.IdProduto;
        const idSalaOrigem = produtoSelecionado.idSala ?? produtoSelecionado.IdSala ?? produtoSelecionado.sala?.idSala ?? produtoSelecionado.Sala?.IdSala;
        const idSalaDestino = salaSelecionada?.idSala ?? salaSelecionada?.IdSala;

        if (!idUsuario || !idProduto || !idSalaOrigem || !idSalaDestino) {
            mostrarAlerta("Erro", "Não foi possível identificar todos os dados do empréstimo. Confira o produto e as salas.");
            return;
        }

        const dadosEmprestimo = {
            idUsuario: Number(idUsuario),
            idProduto: Number(idProduto),
            idSalaOrigem: Number(idSalaOrigem),
            idSalaDestino: Number(idSalaDestino),
            quantidade: Number(quantidade),
            dataPrevistaDevolucao: dataConvertida
        };

        try {
            setEnviando(true);

            await criarEmprestimo(dadosEmprestimo);

            setProdutoSelecionado(null);
            setSalaSelecionada(null);
            setQuantidade("1");
            setPesquisa("");
            setData(null);

            mostrarAlerta(
                "Empréstimo realizado",
                "O material foi registrado em seu nome.",
                "sucesso"
            );

            await carregarDados();
        } catch (erro) {
            mostrarAlerta("Erro", erro?.message || "Não foi possível finalizar o empréstimo.");
        } finally {
            setEnviando(false);
        }
    }

    function Etapa({ numero, titulo }) {
        return (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 12 }}>
                <View style={{ width: 28, height: 28, borderRadius: 9, backgroundColor: VERMELHO_CLARO, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: VERMELHO, fontWeight: "bold" }}>{numero}</Text>
                </View>
                <Text style={{ color: TEXTO, fontSize: 16, fontWeight: "bold" }}>{titulo}</Text>
            </View>
        );
    }

    const estiloCampo = {
        backgroundColor: FUNDO,
        borderRadius: 10,
        padding: 13,
        borderWidth: 1,
        borderColor: BORDA,
        color: TEXTO,
        fontSize: 14
    };

    return (
        <TelaBase titulo="Realizar empréstimo">
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30, gap: 15 }}>
                <View style={{ backgroundColor: VERMELHO, borderRadius: 14, padding: 17, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                    <View style={{ flex: 1 }}>
                        <Text style={{ color: "#FFFFFF", fontSize: 20, fontWeight: "bold" }}>Novo empréstimo</Text>
                        <Text style={{ color: "#FFE5E5", fontSize: 12, marginTop: 4 }}>Preencha os dados para retirar o material.</Text>
                    </View>

                    <TouchableOpacity onPress={carregarDados} disabled={carregando} style={{ backgroundColor: "#FFFFFF", width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" }}>
                        <Text style={{ color: VERMELHO, fontSize: 23 }}>↻</Text>
                    </TouchableOpacity>
                </View>

                {carregando ? (
                    <ActivityIndicator size="large" color={VERMELHO} style={{ marginTop: 30 }} />
                ) : (
                    <>
                        <View style={{ backgroundColor: "#FFFFFF", padding: 15, borderRadius: 13, borderWidth: 1, borderColor: BORDA, gap: 12 }}>
                            <Etapa numero="1" titulo="Escolha o material" />

                            <TextInput
                                style={estiloCampo}
                                placeholder="Pesquisar por nome ou código QR"
                                placeholderTextColor={CINZA}
                                value={pesquisa}
                                onChangeText={texto => {
                                    setPesquisa(texto);
                                    setProdutoSelecionado(null);
                                }}
                            />

                            {produtosFiltrados.map(produto => {
                                const id = produto.idProduto ?? produto.IdProduto;
                                const nome = produto.nome ?? produto.Nome;
                                const estoque = produto.quantidadeDisponivel ?? produto.QuantidadeDisponivel;
                                const selecionado = Number(produtoSelecionado?.idProduto ?? produtoSelecionado?.IdProduto) === Number(id);

                                return (
                                    <TouchableOpacity
                                        key={id}
                                        onPress={() => setProdutoSelecionado(produto)}
                                        style={{ padding: 12, borderRadius: 10, borderWidth: 1, borderColor: selecionado ? VERMELHO : BORDA, backgroundColor: selecionado ? VERMELHO_CLARO : "#FFFFFF", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
                                    >
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ color: TEXTO, fontWeight: "600" }}>{nome}</Text>
                                            <Text style={{ color: CINZA, fontSize: 12, marginTop: 3 }}>Disponível: {estoque}</Text>
                                        </View>
                                        <Text style={{ color: VERMELHO, fontWeight: "bold", fontSize: 18 }}>{selecionado ? "✓" : "›"}</Text>
                                    </TouchableOpacity>
                                );
                            })}

                            {produtosFiltrados.length === 0 && (
                                <Text style={{ color: CINZA, textAlign: "center", padding: 10 }}>Nenhum material disponível encontrado.</Text>
                            )}
                        </View>

                        <View style={{ backgroundColor: "#FFFFFF", padding: 15, borderRadius: 13, borderWidth: 1, borderColor: BORDA, gap: 12 }}>
                            <Etapa numero="2" titulo="Sala de destino" />

                            {salasAtivas.map(sala => {
                                const id = sala.idSala ?? sala.IdSala;
                                const nome = sala.nomeSala ?? sala.NomeSala ?? sala.nome ?? sala.Nome;
                                const codigo = sala.codigoSala ?? sala.CodigoSala;
                                const selecionado = Number(salaSelecionada?.idSala ?? salaSelecionada?.IdSala) === Number(id);

                                return (
                                    <TouchableOpacity
                                        key={id}
                                        onPress={() => setSalaSelecionada(sala)}
                                        style={{ padding: 12, borderRadius: 10, borderWidth: 1, borderColor: selecionado ? VERMELHO : BORDA, backgroundColor: selecionado ? VERMELHO_CLARO : "#FFFFFF", flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
                                    >
                                        <View style={{ flex: 1 }}>
                                            <Text style={{ color: TEXTO, fontWeight: "600" }}>{nome || "Sala sem nome"}</Text>
                                            {codigo ? <Text style={{ color: CINZA, fontSize: 12, marginTop: 3 }}>Código: {codigo}</Text> : null}
                                        </View>
                                        <Text style={{ color: VERMELHO, fontWeight: "bold" }}>{selecionado ? "✓" : "○"}</Text>
                                    </TouchableOpacity>
                                );
                            })}

                            {salasAtivas.length === 0 && (
                                <Text style={{ color: CINZA, textAlign: "center", padding: 10 }}>Nenhuma sala ativa encontrada.</Text>
                            )}
                        </View>

                        <View style={{ backgroundColor: "#FFFFFF", padding: 15, borderRadius: 13, borderWidth: 1, borderColor: BORDA, gap: 12 }}>
                            <Etapa numero="3" titulo="Quantidade" />

                            <TextInput
                                style={estiloCampo}
                                placeholder="Digite a quantidade"
                                placeholderTextColor={CINZA}
                                keyboardType="numeric"
                                value={quantidade}
                                onChangeText={setQuantidade}
                            />

                            {produtoSelecionado && (
                                <Text style={{ color: CINZA, fontSize: 12 }}>
                                    Estoque disponível: {produtoSelecionado.quantidadeDisponivel ?? produtoSelecionado.QuantidadeDisponivel}
                                </Text>
                            )}
                        </View>

                        <View style={{ backgroundColor: "#FFFFFF", padding: 15, borderRadius: 13, borderWidth: 1, borderColor: BORDA, gap: 12 }}>
                            <Etapa numero="4" titulo="Previsão de devolução" />

                            <TouchableOpacity
                                onPress={abrirCalendario}
                                style={{ backgroundColor: FUNDO, borderRadius: 10, borderWidth: 1, borderColor: data ? VERMELHO : BORDA, padding: 13, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
                            >
                                <Text style={{ color: data ? TEXTO : CINZA, fontSize: 14 }}>
                                    {data ? formatarData(data) : "Selecione a data de devolução"}
                                </Text>
                                <Text style={{ color: VERMELHO, fontSize: 21 }}>▦</Text>
                            </TouchableOpacity>

                            {Platform.OS === "ios" && mostrarCalendario && (
                                <DateTimePicker
                                    value={data || new Date()}
                                    mode="date"
                                    display="inline"
                                    minimumDate={new Date(new Date().setHours(0, 0, 0, 0))}
                                    onChange={selecionarData}
                                    locale="pt-BR"
                                />
                            )}
                        </View>

                        <TouchableOpacity
                            onPress={finalizarEmprestimo}
                            disabled={enviando}
                            activeOpacity={0.85}
                            style={{ backgroundColor: VERMELHO, padding: 16, borderRadius: 11, alignItems: "center", justifyContent: "center", opacity: enviando ? 0.6 : 1 }}
                        >
                            {enviando ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "bold" }}>Finalizar empréstimo →</Text>
                            )}
                        </TouchableOpacity>
                    </>
                )}
            </ScrollView>

            <Modal
                visible={alerta.visivel}
                transparent
                animationType="fade"
                onRequestClose={fecharAlerta}
            >
                <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "center", alignItems: "center", padding: 25 }}>
                    <View style={{ width: "100%", maxWidth: 340, backgroundColor: "#FFFFFF", borderRadius: 12, padding: 22 }}>
                        <Text style={{ color: alerta.tipo === "sucesso" ? "#23834D" : VERMELHO, fontSize: 17, fontWeight: "bold", marginBottom: 9 }}>
                            {alerta.titulo}
                        </Text>

                        <Text style={{ color: TEXTO, fontSize: 14, lineHeight: 21, marginBottom: 20 }}>
                            {alerta.mensagem}
                        </Text>

                        <TouchableOpacity
                            onPress={fecharAlerta}
                            style={{ backgroundColor: VERMELHO, padding: 12, borderRadius: 8, alignItems: "center" }}
                        >
                            <Text style={{ color: "#FFFFFF", fontWeight: "bold" }}>
                                {alerta.tipo === "sucesso" ? "Voltar ao início" : "Entendi"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </TelaBase>
    );
}
