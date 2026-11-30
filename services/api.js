
const API_URL = "http://192.168.2.212:5146";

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

export default API_URL;
