/// <reference types="cypress" />
// cypress/e2e/produtos.cy.ts
import { API, setAuthToken } from '../support/api';

describe('Testes de API - Produtos', () => {
  // "let" permite preencher este valor depois; ": string" diz que ele será um texto.
  // O ID só existe depois que a API cria o produto.
  let idDoProduto: string;

  // Usamos "const" porque não vamos trocar estas variáveis por outros objetos.
  // Os nomes das propriedades precisam seguir o formato esperado pela API.
  const dadosDoUsuarioAdmin = {
    email: 'fulano@qa.com',
    password: 'teste',
  };

  // Estes dados são usados ao criar o produto e reaproveitados ao atualizá-lo.
  const dadosDoNovoProduto = {
    // `${...}` coloca o resultado de Date.now() dentro do texto.
    // Isso ajuda a criar um nome diferente a cada execução dos testes.
    nome: `Produto Teste ${Date.now()}`,
    preco: 100,
    descricao: 'Um produto de teste',
    quantidade: 10,
  };

  // "before" roda antes dos testes. "async" permite esperar respostas com "await".
  before(async () => {
    // "await" espera o login terminar antes de continuar para a próxima linha.
    const respostaDoLogin = await API.login.executar(dadosDoUsuarioAdmin);

    // Só guardamos o token quando o login deu certo (status HTTP 200).
    if (respostaDoLogin.status === 200) {
      setAuthToken(respostaDoLogin.data.authorization);
    }
  });

  it('Deve listar todos os produtos', async () => {
    // Chamamos a API e esperamos a resposta antes de fazer as verificações.
    const resposta = await API.produtos.listar();

    // "expect" verifica se a resposta corresponde ao resultado esperado.
    expect(resposta.status).to.equal(200);
    expect(resposta.data).to.have.property('quantidade');
    expect(resposta.data).to.have.property('produtos');
    expect(Array.isArray(resposta.data.produtos)).to.be.true;
  });

  it('Deve criar um novo produto', async () => {
    const resposta = await API.produtos.criar(dadosDoNovoProduto);
    expect(resposta.status).to.equal(201);
    expect(resposta.data).to.have.property('_id');
    expect(resposta.data).to.have.property('message');

    // Guardamos o ID para usar o mesmo produto nos próximos testes.
    idDoProduto = resposta.data._id;
  });

  it('Deve obter um produto específico', async () => {
    const resposta = await API.produtos.obter(idDoProduto);
    expect(resposta.status).to.equal(200);
    expect(resposta.data._id).to.equal(idDoProduto);
  });

  it('Deve atualizar um produto', async () => {
    const produtoAtualizado = {
      // "..." copia os dados do produto original para este novo objeto.
      ...dadosDoNovoProduto,
      // Estas propriedades substituem os valores copiados acima.
      nome: 'Produto Atualizado',
      preco: 150,
    };
    const resposta = await API.produtos.atualizar(idDoProduto, produtoAtualizado);
    expect(resposta.status).to.equal(200);
  });

  it('Deve deletar um produto', async () => {
    const resposta = await API.produtos.deletar(idDoProduto);
    expect(resposta.status).to.equal(200);
  });

  it('Deve retornar 400 ao criar produto sem nome', async () => {
    // Este objeto não tem "nome" de propósito: o teste verifica a resposta de erro.
    const produtoInvalido = {
      preco: 100,
      descricao: 'Produto sem nome',
      quantidade: 5,
    };
    const resposta = await API.produtos.criar(produtoInvalido);
    expect(resposta.status).to.equal(400);
  });

  it('Deve validar campos obrigatórios do produto', async () => {
    // Aqui falta o preço; a API deve rejeitar o cadastro com status 400.
    const produtoSemPreco = {
      nome: 'Produto sem preço',
      descricao: 'Teste',
      quantidade: 10,
    };
    const resposta = await API.produtos.criar(produtoSemPreco);
    expect(resposta.status).to.equal(400);
  });
});
