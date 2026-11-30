import React from "react";
import InicioBase from "../../components/InicioBase";

export default function InicioAdmin() {
    const usuario = {
        nome: "Administrador",

        cards: [
            {
                titulo: "Materiais cadastrados",
                valor: "128"
            },
            {
                titulo: "Estoque baixo",
                valor: "05"
            },
            {
                titulo: "Empréstimos ativos",
                valor: "08"
            }
        ],

        acoes: [
            {
                titulo: "Gerenciar inventário",
                descricao: "Consulte e controle os materiais cadastrados",
                icone: "▤",
                rota: "/telas_em_geral/inventario"
            },
            {
                titulo: "Leitor de QR Code",
                descricao: "Consulte materiais usando um código QR",
                icone: "▦",
                rota: "/telas_em_geral/leitorQR"
            },
            {
                titulo: "Cadastrar materiais",
                descricao: "Adicione novos itens ao estoque",
                icone: "＋",
                rota: "/telas_em_geral/cadastroMateriais"
            },
            {
                titulo: "Controle de empréstimos",
                descricao: "Acompanhe retiradas e devoluções",
                icone: "⇄",
                rota: "/telas_em_geral/emprestimos"
            },
            {
                titulo: "Gerenciar usuários",
                descricao: "Consulte e administre os usuários",
                icone: "♙",
                rota: "/telas_em_geral/usuarios"
            },
            {
                titulo: "Gerenciar salas",
                descricao: "Organize os espaços do almoxarifado",
                icone: "⌂",
                rota: "/telas_em_geral/salas"
            },
            {
                titulo: "Relatórios gerais",
                descricao: "Consulte os dados do almoxarifado",
                icone: "▥",
                rota: "/telas_em_geral/relatorios"
            },
            {
                titulo: "Movimentações",
                descricao: "Supervisione as movimentações do estoque",
                icone: "◷",
                rota: "/telas_em_geral/historico"
            }
        ]
    };

    return <InicioBase usuario={usuario} />;
}
