import React, { createContext, useContext, useState } from "react";
import API_URL from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(null);
    const [carregando, setCarregando] = useState(false);

    async function entrar(matricula, senha) {
        try {
            setCarregando(true);

            const resposta = await fetch(`${API_URL}/api/Login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    matricula,
                    senha
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                return {
                    sucesso: false,
                    mensagem: typeof dados === "string"
                        ? dados
                        : "Não foi possível realizar o login."
                };
            }

            setUsuario(dados.usuario);

            return {
                sucesso: true,
                usuario: dados.usuario
            };

        } catch (erro) {
            return {
                sucesso: false,
                mensagem: "Não foi possível conectar ao servidor."
            };
        } finally {
            setCarregando(false);
        }
    }

    function sair() {
        setUsuario(null);
    }

    return (
        <AuthContext.Provider
            value={{
                usuario,
                perfil: usuario?.perfil ?? usuario?.Perfil ?? null,
                carregando,
                entrar,
                sair
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
