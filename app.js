const express = require('express');

const app = express();
const PORT = 3000;

let totalRequisicoes = 0;

// Permite receber JSON
app.use(express.json());


// Middleware para mostrar as requisições no terminal
function logRequisicao(req, res, next) {
    console.log(`${req.method} ${req.path}`);
    next();
}


// Conta as requisições
function contador(req, res, next) {
    totalRequisicoes++;

    req.numeroRequisicao = totalRequisicoes;

    console.log(`Requisição número: ${totalRequisicoes}`);

    next();
}


// Adiciona algumas informações na requisição
function informacoes(req, res, next) {
    req.horario = new Date();

    console.log(`IP: ${req.ip}`);

    next();
}


// Verifica o tipo de conteúdo enviado
function validarJSON(req, res, next) {
    if (req.method === 'POST' || req.method === 'PUT') {

        if (!req.is('application/json')) {
            return res.status(400).json({
                erro: 'O conteúdo precisa ser enviado como JSON'
            });
        }
    }

    next();
}


// Verifica o tempo da requisição
function tempoResposta(req, res, next) {
    const inicio = Date.now();

    res.on('finish', () => {
        const tempo = Date.now() - inicio;

        console.log(`Tempo de resposta: ${tempo}ms`);
    });

    next();
}


// Middleware de autenticação
function autenticacao(req, res, next) {

    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).json({
            erro: 'Token não informado'
        });
    }

    if (token !== 'Bearer secreto123') {
        return res.status(403).json({
            erro: 'Token inválido'
        });
    }

    req.usuario = {
        id: 1,
        nome: 'João'
    };

    next();
}


// Middlewares globais
app.use(logRequisicao);
app.use(contador);
app.use(informacoes);
app.use(validarJSON);
app.use(tempoResposta);


// Rota inicial
app.get('/', (req, res) => {

    res.json({
        mensagem: 'Bem-vindo ao projeto de Middlewares!',
        requisicao: req.numeroRequisicao,
        horario: req.horario
    });

});


// Rota com informações
app.get('/info', (req, res) => {

    res.json({
        ip: req.ip,
        metodo: req.method,
        caminho: req.path,
        horario: req.horario,
        numeroRequisicao: req.numeroRequisicao
    });

});


// Rota privada
app.get('/privado', autenticacao, (req, res) => {

    res.json({
        mensagem: 'Área privada liberada!',
        usuario: req.usuario,
        horario: req.horario
    });

});


// Rota para receber dados
app.post('/dados', (req, res) => {

    res.json({
        mensagem: 'Dados recebidos com sucesso!',
        dados: req.body,
        horario: req.horario,
        numeroRequisicao: req.numeroRequisicao
    });

});


// Rota de estatísticas
app.get('/stats', (req, res) => {

    res.json({
        totalRequisicoes: totalRequisicoes,
        horario: req.horario
    });

});


// Inicia o servidor
app.listen(PORT, () => {

    console.log(`Servidor rodando em http://localhost:${PORT}`);

});
