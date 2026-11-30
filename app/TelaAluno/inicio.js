import React from "react";
import InicioBase from "../../components/InicioBase";

export default function InicioAluno() {
    const usuario = {
        nome: "Aluno",

        cards: [
            { titulo: "Materiais disponíveis", valor: "128" },
            { titulo: "Meus empréstimos", valor: "03" },
            { titulo: "Solicitações", valor: "02" }
        ],

        acoes: [
            {
                titulo: "Consultar inventário",
                descricao: "Veja os materiais disponíveis",
                icone: "▤",
                rota: "/telas_em_geral/inventario"
            },
            {
                titulo: "Solicitar empréstimo",
                descricao: "Peça um material ao almoxarifado",
                icone: "＋",
                rota: "/telas_em_geral/emprestimos"
            },
            {
                titulo: "Meus empréstimos",
                descricao: "Acompanhe suas solicitações",
                icone: "⇄",
                rota: "/telas_em_geral/emprestimos"
            },
            {
                titulo: "Histórico",
                descricao: "Consulte suas movimentações",
                icone: "◷",
                rota: "/telas_em_geral/historico"
            }
        ]
    };

    return <InicioBase usuario={usuario} />;
}