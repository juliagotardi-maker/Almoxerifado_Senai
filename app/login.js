
import React, { useState } from "react";
import {View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, StatusBar, ScrollView, KeyboardAvoidingView, Platform} from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const router = useRouter();

    const { entrar: autenticar, carregando } = useAuth();

    const [matricula, setMatricula] = useState("");
    const [senha, setSenha] = useState("");
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [erroLogin, setErroLogin] = useState("");

    async function entrar() {
        setErroLogin("");

        if (!matricula.trim() || !senha.trim()) {
            setErroLogin("Preencha a matrícula e a senha para continuar.");
            return;
        }

        const resultado = await autenticar(
            matricula,
            senha
        );

        if (!resultado.sucesso) {
            setErroLogin(
                "Matrícula ou senha incorretos. Verifique seus dados e tente novamente."
            );
            return;
        }

        const perfil = resultado.usuario.Perfil
            ?? resultado.usuario.perfil;

        switch (perfil) {
            case "Aluno":
                router.replace("/TelaAluno/inicio");
                break;

            case "Professor":
                router.replace("/TelaProfessor/inicio");
                break;

            case "Administrador":
                router.replace("/TelaAdmin/inicio");
                break;

            default:
                Alert.alert(
                    "Erro",
                    "Perfil de usuário inválido."
                );
                break;
        }
    }

    return (
        <KeyboardAvoidingView
            style={Styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <StatusBar
                backgroundColor="#FFFFFF"
                barStyle="dark-content"
            />

            <View style={Styles.redDecoration} />

            <ScrollView
                contentContainerStyle={Styles.scroll}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <View style={Styles.header}>
                    <Image
                        source={require("../assets/logoSenai.png")}
                        style={Styles.logo}
                        resizeMode="contain"
                    />

                    <View style={Styles.logoDivider} />

                    <Text style={Styles.headerText}>
                        INVENTÁRIO
                    </Text>
                </View>

                <View style={Styles.content}>
                    <Text style={Styles.eyebrow}>
                        GESTÃO INTELIGENTE
                    </Text>

                    <Text style={Styles.title}>
                        Bem-vindo de volta
                    </Text>

                    <Text style={Styles.subtitle}>
                        Acesse para gerenciar materiais, equipamentos e kits dos laboratórios.
                    </Text>

                    <View style={Styles.form}>
                        <Text style={Styles.label}>
                            Matrícula
                        </Text>

                        <View style={Styles.inputContainer}>
                            <Text style={Styles.inputIcon}>
                                ♙
                            </Text>

                            <TextInput
                                style={Styles.input}
                                placeholder="Digite sua matrícula"
                                placeholderTextColor="#A0A0A0"
                                value={matricula}
                                onChangeText={(texto) => {
                                    setMatricula(texto);
                                    setErroLogin("");
                                }}
                                keyboardType="numeric"
                            />
                        </View>

                        <Text style={Styles.label}>
                            Senha
                        </Text>

                        <View style={Styles.inputContainer}>
                            <Text style={Styles.inputIcon}>
                                ◷
                            </Text>

                            <TextInput
                                style={Styles.input}
                                placeholder="Digite sua senha"
                                placeholderTextColor="#A0A0A0"
                                value={senha}
                                onChangeText={(texto) => {
                                    setSenha(texto);
                                    setErroLogin("");
                                }}
                                secureTextEntry={!mostrarSenha}
                            />

                            <TouchableOpacity
                                onPress={() => setMostrarSenha(!mostrarSenha)}
                            >
                                <Text style={Styles.eyeIcon}>
                                    {mostrarSenha ? "◉" : "◎"}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {erroLogin !== "" && (
                            <View style={Styles.errorContainer}>
                                <View style={Styles.errorIconContainer}>
                                    <Text style={Styles.errorIcon}>
                                        !
                                    </Text>
                                </View>

                                <Text style={Styles.errorText}>
                                    {erroLogin}
                                </Text>
                            </View>
                        )}

                        <TouchableOpacity
                            style={[
                                Styles.button,
                                carregando && Styles.buttonDisabled
                            ]}
                            onPress={entrar}
                            activeOpacity={0.85}
                            disabled={carregando}
                        >
                            <Text style={Styles.buttonText}>
                                {carregando ? "Entrando..." : "Entrar"}
                            </Text>

                            <Text style={Styles.buttonArrow}>
                                ›
                            </Text>
                        </TouchableOpacity>

                        <View style={Styles.help}>
                            <Text style={Styles.helpText}>
                                Problemas com o acesso?
                            </Text>

                            <Text style={Styles.helpHighlight}>
                                Fale com o administrador da sua unidade
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={Styles.footer}>
                    <View style={Styles.secureIcon}>
                        <Text style={Styles.check}>
                            ✓
                        </Text>
                    </View>

                    <Text style={Styles.footerText}>
                        Ambiente seguro SENAI
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const Styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },

    scroll: {
        flexGrow: 1,
        paddingBottom: 25,
    },

    redDecoration: {
        position: "absolute",
        top: -105,
        right: -105,
        width: 205,
        height: 205,
        borderRadius: 110,
        backgroundColor: "#E30613",
    },

    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 25,
        paddingTop: 48,
        height: 105,
        zIndex: 1,
    },

    logo: {
        width: 98,
        height: 42,
    },

    logoDivider: {
        width: 1,
        height: 23,
        backgroundColor: "#DADADA",
        marginHorizontal: 10,
    },

    headerText: {
        color: "#333333",
        fontSize: 9,
        fontWeight: "700",
        letterSpacing: 1.2,
    },

    content: {
        paddingHorizontal: 27,
        marginTop: 78,
    },

    eyebrow: {
        color: "#E30613",
        fontSize: 9,
        fontWeight: "800",
        letterSpacing: 2,
        marginBottom: 7,
    },

    title: {
        color: "#202020",
        fontSize: 25,
        fontWeight: "800",
        letterSpacing: -0.8,
    },

    subtitle: {
        color: "#777777",
        fontSize: 12,
        lineHeight: 20,
        marginTop: 9,
        marginBottom: 28,
    },

    form: {
        width: "100%",
    },

    label: {
        color: "#333333",
        fontSize: 11,
        fontWeight: "700",
        marginBottom: 8,
        marginLeft: 2,
    },

    inputContainer: {
        height: 45,
        borderWidth: 1,
        borderColor: "#E4E4E4",
        borderRadius: 11,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 13,
        marginBottom: 17,
        backgroundColor: "#FAFAFA",
    },

    inputIcon: {
        color: "#999999",
        fontSize: 17,
        width: 24,
    },

    input: {
        flex: 1,
        height: "100%",
        color: "#333333",
        fontSize: 12,
        paddingHorizontal: 5,
    },

    eyeIcon: {
        color: "#888888",
        fontSize: 18,
        paddingHorizontal: 3,
    },

    errorContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFF3F3",
        borderWidth: 1,
        borderColor: "#F5CDCD",
        borderRadius: 10,
        padding: 12,
        marginTop: -5,
        marginBottom: 17,
    },

    errorIconContainer: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "#E30613",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
    },

    errorIcon: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "800",
    },

    errorText: {
        flex: 1,
        color: "#B4232C",
        fontSize: 11,
        lineHeight: 17,
        fontWeight: "600",
    },

    button: {
        height: 48,
        backgroundColor: "#E30613",
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        marginTop: 1,
        elevation: 5,
        shadowColor: "#E30613",
        shadowOpacity: 0.2,
        shadowRadius: 9,
        shadowOffset: {
            width: 0,
            height: 5,
        },
    },

    buttonDisabled: {
        opacity: 0.7,
    },

    buttonText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "800",
    },

    buttonArrow: {
        color: "#FFFFFF",
        fontSize: 23,
        position: "absolute",
        right: 20,
        top: 7,
    },

    help: {
        alignItems: "center",
        marginTop: 22,
    },

    helpText: {
        color: "#888888",
        fontSize: 10,
    },

    helpHighlight: {
        color: "#E30613",
        fontSize: 10,
        fontWeight: "700",
        marginTop: 5,
        textAlign: "center",
    },

    footer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        marginTop: 110,
        paddingBottom: 8,
    },

    secureIcon: {
        width: 15,
        height: 15,
        borderRadius: 10,
        backgroundColor: "#EEEEEE",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 7,
    },

    check: {
        color: "#999999",
        fontSize: 10,
        fontWeight: "bold",
    },

    footerText: {
        color: "#999999",
        fontSize: 9,
    },
});
