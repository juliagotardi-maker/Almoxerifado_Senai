
import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image } from "react-native";
import { useRouter } from "expo-router";

const linksPadrao = [
    ["Início", "/telas_em_geral/inicio"],
    ["Inventário", "/telas_em_geral/inventario"],
    ["Salas", "/telas_em_geral/salasLaboratorios"],
    ["Empréstimos", "/telas_em_geral/emprestimos"],
    ["Devoluções", "/telas_em_geral/devolucoes"],
    ["Notificações", "/telas_em_geral/notificacoes"],
    ["Perfil", "/telas_em_geral/perfil"],
    ["Usuários", "/telas_em_geral/usuarios"],
    ["Histórico", "/telas_em_geral/historico"],
    ["Relatórios", "/telas_em_geral/relatorios"]
];

export default function TelaBase({ title, subtitle, children, links }) {
    const router = useRouter();

    const linksExibidos = links || linksPadrao;

    return (
        <View style={s.container}>
            <View style={s.header}>
                <Image
                    source={require("../assets/logoSenai.png")}
                    style={s.logo}
                    resizeMode="contain"
                />

                <View style={{ flex: 1 }}>
                    <Text style={s.brand}>ALMOXARIFADO</Text>
                    <Text style={s.brandSub}>SISTEMA DE GESTÃO SENAI</Text>
                </View>

                <TouchableOpacity
                    onPress={() => router.push("/telas_em_geral/perfil")}
                    style={s.avatar}
                    activeOpacity={0.7}
                >
                    <Text style={s.avatarText}>♙</Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={s.nav}
                contentContainerStyle={s.navContent}
            >
                {linksExibidos.map(([label, path]) => (
                    <TouchableOpacity
                        key={path}
                        style={s.navItem}
                        onPress={() => router.push(path)}
                        activeOpacity={0.7}
                    >
                        <Text style={s.navText}>{label}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <ScrollView
                contentContainerStyle={s.content}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Text style={s.eyebrow}>SENAI • ALMOXARIFADO</Text>

                <Text style={s.title}>{title}</Text>

                {!!subtitle && (
                    <Text style={s.subtitle}>{subtitle}</Text>
                )}

                {children}

                <Text style={s.footer}>Ambiente seguro SENAI</Text>
            </ScrollView>
        </View>
    );
}

export const UI = {
    red: "#E30613",
    ink: "#292929",
    muted: "#777777",
    line: "#E7E7E7",
    pale: "#FFF2F2",
    gray: "#F6F6F6",

    card: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#E7E7E7",
        borderRadius: 13,
        padding: 16,
        marginBottom: 16
    },

    h2: {
        color: "#292929",
        fontSize: 16,
        fontWeight: "800",
        marginBottom: 12
    },

    label: {
        color: "#444444",
        fontSize: 12,
        fontWeight: "700",
        marginBottom: 7,
        marginTop: 10
    },

    input: {
        borderWidth: 1,
        borderColor: "#E2E2E2",
        backgroundColor: "#FAFAFA",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        color: "#292929",
        fontSize: 13
    },

    button: {
        backgroundColor: "#E30613",
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 12,
        minHeight: 48
    },

    buttonText: {
        color: "#FFFFFF",
        fontWeight: "800",
        fontSize: 13
    },

    secondary: {
        backgroundColor: "#FFF1F1",
        paddingVertical: 13,
        paddingHorizontal: 14,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 10,
        minHeight: 46
    },

    secondaryText: {
        color: "#E30613",
        fontWeight: "700",
        fontSize: 12
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10
    },

    pill: {
        backgroundColor: "#E6F5E9",
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 20
    },

    pillText: {
        color: "#26723A",
        fontSize: 11,
        fontWeight: "700"
    }
};

const s = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF"
    },

    header: {
        minHeight: 76,
        paddingHorizontal: 17,
        paddingTop: 22,
        paddingBottom: 10,
        flexDirection: "row",
        alignItems: "center",
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE",
        gap: 12
    },

    logo: {
        width: 76,
        height: 38
    },

    brand: {
        fontSize: 12,
        fontWeight: "900",
        color: "#333333",
        letterSpacing: 1
    },

    brandSub: {
        fontSize: 9,
        color: "#888888",
        marginTop: 4,
        letterSpacing: 0.5
    },

    avatar: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: "#F4F4F4",
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "#E7E7E7"
    },

    avatarText: {
        color: "#555555",
        fontSize: 20
    },

    nav: {
        maxHeight: 65,
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE",
        paddingVertical: 9
    },

    navContent: {
        paddingHorizontal: 16,
        alignItems: "center",
        gap: 12
    },

    navItem: {
        backgroundColor: "#FFF1F1",
        borderRadius: 12,
        paddingHorizontal: 18,
        paddingVertical: 12,
        minHeight: 44,
        justifyContent: "center",
        alignItems: "center"
    },

    navText: {
        color: "#B9000B",
        fontSize: 12,
        fontWeight: "700"
    },

    content: {
        padding: 20,
        paddingBottom: 35
    },

    eyebrow: {
        color: "#E30613",
        fontSize: 10,
        fontWeight: "900",
        letterSpacing: 1.5,
        marginBottom: 7
    },

    title: {
        color: "#222222",
        fontSize: 25,
        fontWeight: "900"
    },

    subtitle: {
        color: "#777777",
        fontSize: 12,
        lineHeight: 19,
        marginTop: 7,
        marginBottom: 20
    },

    footer: {
        textAlign: "center",
        color: "#AAAAAA",
        fontSize: 10,
        marginTop: 25
    }
});
