// backend/server.js

const express = require('express');
const cors = require('cors');
require('dotenv').config();
const sequelize = require('./database');
const Usuario = require('./models/usuario'); // CORRIGIDO: Agora importa e usa 'Usuario'
const Antropometria = require('./models/antropometria'); // <-- 1. IMPORTAR O NOVO MODELO
const RiscoACSM = require('./models/riscoACSM');
const NivelAtividade = require('./models/nivelAtividade');
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken');
const verifyToken = require('./middleware/authMiddleware');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// sequelize.sync() agora vai criar a tabela 'antropometria' automaticamente
sequelize.sync({ force: false }).then(() => {
  console.log('🔄 Modelos sincronizados com o banco de dados.');
});

// Rota de teste
app.get('/', (req, res) => {
  res.json({ message: "Olá do servidor FitFlow!" });
});

// Rota para registrar usuários (versão correta com criptografia)
// CORRIGIDO: URL padronizada para /api/usuarios/registrar
app.post('/api/usuarios/registrar', async (req, res) => {
  try {
    // Adicionamos dataNascimento e sexo
    const { nome, email, whatsapp, experiencia, senha, dataNascimento, sexo } = req.body;

    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(senha, salt);

    const novoUsuario = await Usuario.create({
      nome,
      email,
      whatsapp,
      experiencia,
      senha: senhaHash,
      dataNascimento, // Salva o novo campo
      sexo            // Salva o novo campo
    });

    console.log('✅ Usuário salvo no banco de dados:', novoUsuario.toJSON());
    res.status(201).json({ message: 'Usuário cadastrado com sucesso!' });

  } catch (error) {
    console.error('❌ Erro ao registrar usuário:', error);
    res.status(500).json({ message: 'Erro ao cadastrar usuário.' });
  }
});

// Rota de Login
app.post('/api/login', async (req, res) => {
    try {
        const { email, senha } = req.body;

        const usuario = await Usuario.findOne({ where: { email: email } }); // CORRIGIDO
        if (!usuario) { // CORRIGIDO
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        const senhaValida = await bcrypt.compare(senha, usuario.senha); // CORRIGIDO
        if (!senhaValida) {
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        const token = jwt.sign(
            { id: usuario.id, role: usuario.role }, // CORRIGIDO
            'SEU_SEGREDO_SUPER_SECRETO',
            { expiresIn: '8h' }
        );

        console.log(`✅ Usuário ${usuario.email} logado com sucesso.`); // CORRIGIDO
        res.status(200).json({ message: 'Login bem-sucedido!', token: token });

    } catch (error) {
        console.error('❌ Erro no login:', error);
        res.status(500).json({ message: 'Erro interno no servidor.' });
    }
});

// Rota para listar todos os usuários
// CORRIGIDO: URL padronizada e protegida
app.get('/api/usuarios', verifyToken, async (req, res) => {
  try {
    const usuarios = await Usuario.findAll(); // CORRIGIDO
    res.status(200).json(usuarios); // CORRIGIDO
  } catch (error) {
    console.error('❌ Erro ao buscar usuários:', error); // CORRIGIDO
    res.status(500).json({ message: 'Erro ao buscar usuários.' }); // CORRIGIDO
  }
});

// Rota para excluir um usuário
// CORRIGIDO: URL padronizada e protegida
app.delete('/api/usuarios/:id', verifyToken, async (req, res) => {
  try {
    const usuarioId = req.params.id; // CORRIGIDO
    const resultado = await Usuario.destroy({ where: { id: usuarioId } }); // CORRIGIDO

    if (resultado === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado.' }); // CORRIGIDO
    }

    console.log(`✅ Usuário com ID ${usuarioId} foi excluído.`); // CORRIGIDO
    res.status(200).json({ message: 'Usuário excluído com sucesso!' }); // CORRIGIDO

  } catch (error) {
    console.error('❌ Erro ao excluir usuário:', error); // CORRIGIDO
    res.status(500).json({ message: 'Erro ao excluir usuário.' }); // CORRIGIDO
  }
});

// Rota para atualizar um usuário
// CORRIGIDO: URL padronizada e protegida
app.put('/api/usuarios/:id', verifyToken, async (req, res) => {
  try {
    const usuarioId = req.params.id; // CORRIGIDO
    const dadosAtualizados = req.body;

    const [numLinhasAtualizadas, [usuarioAtualizado]] = await Usuario.update(dadosAtualizados, { // CORRIGIDO
      where: { id: usuarioId }, // CORRIGIDO
      returning: true
    });

    if (numLinhasAtualizadas === 0) {
      return res.status(404).json({ message: 'Usuário não encontrado.' }); // CORRIGIDO
    }

    console.log(`✅ Usuário com ID ${usuarioId} foi atualizado.`); // CORRIGIDO
    res.status(200).json({ message: 'Usuário atualizado com sucesso!', usuario: usuarioAtualizado }); // CORRIGIDO

  } catch (error) {
    console.error('❌ Erro ao atualizar usuário:', error); // CORRIGIDO
    res.status(500).json({ message: 'Erro ao atualizar usuário.' }); // CORRIGIDO
  }
});

// --- 2. NOVAS ROTAS PROTEGIDAS PARA ANTROPOMETRIA ---

// Rota para BUSCAR os dados antropométricos do usuário logado
app.get('/api/antropometria', verifyToken, async (req, res) => {
    try {
        // req.user.id é fornecido pelo middleware verifyToken
        const dados = await Antropometria.findOne({
            where: { usuarioId: req.user.id }
        });

        if (!dados) {
            return res.status(404).json({ message: 'Nenhum dado antropométrico encontrado para este usuário.' });
        }

        res.status(200).json(dados);
    } catch (error) {
        console.error('❌ Erro ao buscar dados antropométricos:', error);
        res.status(500).json({ message: 'Erro ao buscar dados antropométricos.' });
    }
});

// Rota para SALVAR ou ATUALIZAR os dados antropométricos do usuário logado
app.post('/api/antropometria', verifyToken, async (req, res) => {
    try {
        const usuarioId = req.user.id;
        const { peso, altura, percentualGordura, tempoDiarioDisponivel, diasSemanaDisponiveis } = req.body;

        // Procura se já existem dados para este usuário
        let dados = await Antropometria.findOne({ where: { usuarioId } });

        if (dados) {
            // Se existem, atualiza os dados
            dados.peso = peso;
            dados.altura = altura;
            dados.percentualGordura = percentualGordura;
            dados.tempoDiarioDisponivel = tempoDiarioDisponivel;
            dados.diasSemanaDisponiveis = diasSemanaDisponiveis;
            await dados.save();
            res.status(200).json({ message: 'Dados atualizados com sucesso!', dados });
        } else {
            // Se não existem, cria um novo registro
            dados = await Antropometria.create({
                peso,
                altura,
                percentualGordura,
                tempoDiarioDisponivel,
                diasSemanaDisponiveis,
                usuarioId // Vincula os dados ao usuário logado
            });
            res.status(201).json({ message: 'Dados salvos com sucesso!', dados });
        }
    } catch (error) {
        console.error('❌ Erro ao salvar dados antropométricos:', error);
        res.status(500).json({ message: 'Erro ao salvar dados.' });
    }
});
// ----------------------------------------------------

// --- NOVAS ROTAS PROTEGIDAS PARA O QUESTIONÁRIO ACSM ---

// Rota para BUSCAR as respostas do questionário do usuário logado
app.get('/api/risco-acsm', verifyToken, async (req, res) => {
    try {
        const respostas = await RiscoACSM.findOne({
            where: { usuarioId: req.user.id }
        });

        if (!respostas) {
            return res.status(404).json({ message: 'Nenhum questionário encontrado para este usuário.' });
        }

        res.status(200).json(respostas);
    } catch (error) {
        console.error('❌ Erro ao buscar respostas ACSM:', error);
        res.status(500).json({ message: 'Erro ao buscar respostas do questionário.' });
    }
});

// Rota para SALVAR ou ATUALIZAR as respostas do questionário do usuário logado
app.post('/api/risco-acsm', verifyToken, async (req, res) => {
    try {
        const usuarioId = req.user.id;
        const dadosDoFormulario = req.body; // Pega todas as 15 respostas do body

        let respostas = await RiscoACSM.findOne({ where: { usuarioId } });

        if (respostas) {
            // Se já existe, atualiza
            await respostas.update(dadosDoFormulario);
            res.status(200).json({ message: 'Questionário atualizado com sucesso!', respostas });
        } else {
            // Se não existe, cria um novo
            respostas = await RiscoACSM.create({
                ...dadosDoFormulario, // Espalha todas as respostas do formulário
                usuarioId // Vincula ao usuário logado
            });
            res.status(201).json({ message: 'Questionário salvo com sucesso!', respostas });
        }
    } catch (error) {
        console.error('❌ Erro ao salvar respostas ACSM:', error);
        res.status(500).json({ message: 'Erro ao salvar respostas.' });
    }
});
// -----------------------------------------------------------

// --- NOVAS ROTAS PROTEGIDAS PARA O NÍVEL DE ATIVIDADE FÍSICA ---

// Rota para BUSCAR os dados de nível de atividade do usuário logado
app.get('/api/nivel-atividade', verifyToken, async (req, res) => {
    try {
        const dados = await NivelAtividade.findOne({
            where: { usuarioId: req.user.id }
        });
        if (!dados) {
            return res.status(404).json({ message: 'Nenhum dado de atividade física encontrado.' });
        }
        res.status(200).json(dados);
    } catch (error) {
        console.error('❌ Erro ao buscar nível de atividade:', error);
        res.status(500).json({ message: 'Erro ao buscar dados.' });
    }
});

// Rota para SALVAR ou ATUALIZAR os dados e realizar os CÁLCULOS
app.post('/api/nivel-atividade', verifyToken, async (req, res) => {
    try {
        const usuarioId = req.user.id;
        const dadosBrutos = req.body;

        // --- LÓGICA DE CÁLCULO ---
        const totalMinModerado = (dadosBrutos.horasAtivModerada * 60) + dadosBrutos.minutosAtivModerada;
        const totalMinVigoroso = (dadosBrutos.horasAtivVigorosa * 60) + dadosBrutos.minutosAtivVigorosa;

        const totalAtivModerada = dadosBrutos.diasAtivModerada * totalMinModerado * 4.45;
        const totalAtivVigorosa = dadosBrutos.diasAtivVigorosa * totalMinVigoroso * 7.35;
        const totalGeralAtividade = totalAtivModerada + totalAtivVigorosa;

        let classificacaoAtividade;
        if (totalGeralAtividade >= 720) classificacaoAtividade = 5; // Extremamente ativo
        else if (totalGeralAtividade >= 600) classificacaoAtividade = 4; // Muito ativo
        else if (totalGeralAtividade >= 300) classificacaoAtividade = 3; // Ativo
        else if (totalGeralAtividade >= 150) classificacaoAtividade = 2; // Pouco ativo
        else classificacaoAtividade = 1; // Sedentário
        // -------------------------

        const dadosCompletos = {
            ...dadosBrutos,
            totalAtivModerada,
            totalAtivVigorosa,
            totalGeralAtividade,
            classificacaoAtividade,
            usuarioId
        };

        let dados = await NivelAtividade.findOne({ where: { usuarioId } });

        if (dados) {
            // Atualiza
            await dados.update(dadosCompletos);
            res.status(200).json({ message: 'Dados de atividade atualizados!', dados });
        } else {
            // Cria
            dados = await NivelAtividade.create(dadosCompletos);
            res.status(201).json({ message: 'Dados de atividade salvos!', dados });
        }
    } catch (error) {
        console.error('❌ Erro ao salvar nível de atividade:', error);
        res.status(500).json({ message: 'Erro ao salvar dados.' });
    }
});
// ------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});