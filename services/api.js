const API_URL = "http://10.90.146.15:5146";

export async function testarConexao() {
    try {
        const resposta = await fetch(`${API_URL}/swagger/index.html`);

        if (resposta.ok) {
            console.log("Conexão com o backend estabelecida!");
            return true;
        }

        console.log("Backend respondeu com erro:", resposta.status);
        return false;
    } catch (erro) {
        console.log("Erro ao conectar com o backend:", erro);
        return false;
    }
}

export async function buscarProdutos() {
    const resposta = await fetch(`${API_URL}/api/Produtos`);

    if (!resposta.ok) {
        throw new Error("Não foi possível buscar os produtos.");
    }

    return await resposta.json();
}

export async function buscarEstoqueBaixo() {
    const resposta = await fetch(`${API_URL}/api/Produtos/estoque-baixo`);

    if (!resposta.ok) {
        throw new Error("Não foi possível buscar o estoque baixo.");
    }

    return await resposta.json();
}

export async function buscarEmprestimos() {
    const resposta = await fetch(`${API_URL}/api/Emprestimos`);

    if (!resposta.ok) {
        throw new Error("Não foi possível buscar os empréstimos.");
    }

    return await resposta.json();
}

export async function buscarSalas() {
    const resposta = await fetch(`${API_URL}/api/Salas`);

    if (!resposta.ok) {
        throw new Error("Não foi possível buscar as salas.");
    }

    return await resposta.json();
}

export async function criarEmprestimo(dados) {
    const resposta = await fetch(`${API_URL}/api/Emprestimos`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });

    const resultado = await resposta.json().catch(() => null);

    if (!resposta.ok) {
        throw new Error(
            resultado?.mensagem ||
            resultado?.title ||
            "Não foi possível registrar o empréstimo."
        );
    }

    return resultado;
}

export default API_URL;
