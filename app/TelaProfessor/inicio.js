
import React from "react";
import InicioBase from "../../components/InicioBase";

export default function InicioProfessor() {
    const usuario = {
        nome: "Professor",

        cards: [
            {
                titulo: "Materiais disponíveis",
                valor: "128"
            },
            {
                titulo: "Empréstimos ativos",
                valor: "08"
            },
            {
                titulo: "Devoluções pendentes",
                valor: "03"
            }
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
                descricao: "Solicite materiais para suas atividades",
                icone: "＋",
                rota: "/telas_em_geral/emprestimos"
            },
            {
                titulo: "Conferir devoluções",
                descricao: "Acompanhe as devoluções pendentes",
                icone: "✓",
                rota: "/telas_em_geral/devolucoes"
            },
            {
                titulo: "Registrar ocorrências",
                descricao: "Registre problemas relacionados aos materiais",
                icone: "!",
                rota: "/telas_em_geral/relatorios"
            },
            {
                titulo: "Gerenciar salas",
                descricao: "Consulte e organize as salas",
                icone: "⌂",
                rota: "/telas_em_geral/salas"
            },
            {
                titulo: "Supervisionar movimentações",
                descricao: "Acompanhe as movimentações do estoque",
                icone: "⇄",
                rota: "/telas_em_geral/historico"
            }
        ]
    };

    return <InicioBase usuario={usuario} />;
}
