console.log("");// backend/server.js
const axios = require('axios');
const express = require('express');
const cors = require('cors');
//const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);//
require('dotenv').config();
const sequelize = require('./database');

const Usuario = require('./models/usuario'); // CORRIGIDO: Agora importa e usa 'Usuario'
const Antropometria = require('./models/antropometria'); // <-- 1. IMPORTAR O NOVO MODELO
const RiscoACSM = require('./models/riscoACSM');
const NivelAtividade = require('./models/nivelAtividade');
const Avaliacao = require('./models/avaliacao');
const Planilha = require('./models/planilha');
const SessaoTreino = require('./models/sessaoTreino');
const Anamnese = require('./models/anamnese');

const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken');
const { verifyToken, verifyAdmin } = require('./middleware/authMiddleware');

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
        res.status(200).json({ message: 'Login bem-sucedido!', token: token, role: usuario.role });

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

// --- NOVA ROTA INTELIGENTE PARA ESTIMAR O VO2MÁX ---
app.post('/api/avaliacoes/estimar-vo2max', verifyToken, async (req, res) => {
    try {
        const usuarioId = req.user.id;

        // 1. Buscar todos os dados necessários de tabelas diferentes
        const usuario = await Usuario.findByPk(usuarioId);
        const antropometria = await Antropometria.findOne({ where: { usuarioId } });
        const nivelAtividade = await NivelAtividade.findOne({ where: { usuarioId } });

        // 2. Validar se todos os dados necessários existem
        if (!usuario || !antropometria || !nivelAtividade || !usuario.dataNascimento || !usuario.sexo) {
            return res.status(400).json({ message: 'Dados insuficientes. Por favor, preencha todos os formulários anteriores (antropometria, nível de atividade) e seus dados de perfil (data de nascimento, sexo).' });
        }

        // 3. Realizar os cálculos
        const hoje = new Date();
        const nascimento = new Date(usuario.dataNascimento);
        let idade = hoje.getFullYear() - nascimento.getFullYear();
        const mes = hoje.getMonth() - nascimento.getMonth();
        if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
            idade--;
        }

        const imc = antropometria.peso / (antropometria.altura * antropometria.altura);
        const sexoValor = usuario.sexo === 'masculino' ? 1 : 0;
        const nivelAtividadeValor = nivelAtividade.classificacaoAtividade;

        // 4. Aplicar a equação
        const vo2maxEstimado = 56.363 + (1.921 * nivelAtividadeValor) - (0.381 * idade) - (0.754 * imc) + (10.987 * sexoValor);

        // 5. Salvar (ou atualizar) o resultado
        let avaliacao = await Avaliacao.findOne({ where: { usuarioId, tipo: 'estimativa' } });
        if (avaliacao) {
            // Atualiza se já existir
            await avaliacao.update({ vo2max: vo2maxEstimado, dataAvaliacao: new Date() });
        } else {
            // Cria se não existir
            avaliacao = await Avaliacao.create({
                tipo: 'estimativa',
                vo2max: vo2maxEstimado,
                usuarioId
            });
        }
        
        res.status(200).json({ message: 'VO2máx estimado com sucesso!', avaliacao });

    } catch (error) {
        console.error('❌ Erro ao estimar VO2máx:', error);
        res.status(500).json({ message: 'Erro ao processar a estimativa.' });
    }
});
// --------------------------------------------------------

// --- NOVA ROTA PARA O PRESCRITOR VER O PERFIL COMPLETO DE UM CLIENTE ---
app.get('/api/prescritor/cliente/:id', verifyToken, async (req, res) => {
    try {
        const clienteId = req.params.id;

        // Usamos findByPk para buscar o usuário pelo ID e 'include' para trazer os dados relacionados
        const perfilCompleto = await Usuario.findByPk(clienteId, {
            // Removemos o atributo 'senha' da resposta para segurança
            attributes: { exclude: ['senha'] },
            include: [
                { model: Antropometria },
                { model: RiscoACSM },
                { model: NivelAtividade },
                { 
                  model: Avaliacao,
                  // Podemos adicionar filtros, como pegar apenas a avaliação mais recente
                  order: [['dataAvaliacao', 'DESC']],
                  limit: 1 
                },
                { model: Anamnese } // <-- AQUI ESTÁ A LINHA ADICIONADA
            ]
        });

        if (!perfilCompleto) {
            return res.status(404).json({ message: 'Cliente não encontrado.' });
        }

        res.status(200).json(perfilCompleto);

    } catch (error) {
        console.error('❌ Erro ao buscar perfil completo do cliente:', error);
        res.status(500).json({ message: 'Erro ao buscar perfil do cliente.' });
    }
});
// ----------------------------------------------------------------------

// --- NOVA ROTA PARA O PRESCRITOR CRIAR UMA SESSÃO DE TREINO ---
app.post('/api/sessoes-treino', verifyToken, async (req, res) => {
    try {
        // O ID do prescritor vem do token do usuário logado
        const prescritorId = req.user.id;

        // Os dados do treino e o ID do cliente vêm do corpo da requisição
        const { clienteId, dataTreino, aquecimento, partePrincipal, voltaCalma } = req.body;

        if (!clienteId || !dataTreino || !partePrincipal) {
            return res.status(400).json({ message: 'Dados insuficientes. Cliente, data e parte principal são obrigatórios.' });
        }

        // 1. Encontrar ou criar uma Planilha para o cliente.
        // Isso garante que todos os treinos fiquem organizados.
        let planilha = await Planilha.findOne({ where: { clienteId } });

        if (!planilha) {
            // Se não existir, cria uma nova planilha padrão para este cliente
            planilha = await Planilha.create({
                nome: `Plano de Treinamento - Cliente ID ${clienteId}`,
                clienteId: clienteId,
                prescritorId: prescritorId,
                dataInicio: new Date()
            });
        }

        // 2. Criar a nova Sessão de Treino, vinculada à planilha encontrada ou criada.
        const novaSessao = await SessaoTreino.create({
            dataTreino,
            aquecimento,
            partePrincipal, // Salva o objeto JSON diretamente
            voltaCalma,
            planilhaId: planilha.id // Vincula a sessão à planilha
        });

        res.status(201).json({ message: 'Sessão de treino salva com sucesso!', sessao: novaSessao });

    } catch (error) {
        console.error('❌ Erro ao salvar sessão de treino:', error);
        res.status(500).json({ message: 'Erro ao salvar a sessão de treino.' });
    }
});
// --------------------------------------------------------------------

// --- NOVA ROTA PARA O CLIENTE BUSCAR SEUS TREINOS ---
app.get('/api/planilha/minha-planilha', verifyToken, async (req, res) => {
    try {
        // O ID do cliente vem do token do usuário logado
        const clienteId = req.user.id;

        // 1. Encontrar a planilha ativa do cliente
        const planilha = await Planilha.findOne({
            where: { clienteId: clienteId },
            // Ordena para pegar a mais recente, caso haja mais de uma
            order: [['createdAt', 'DESC']]
        });

        if (!planilha) {
            return res.status(404).json({ message: 'Nenhuma planilha de treino encontrada para você.' });
        }

        // 2. Buscar todas as sessões de treino associadas a essa planilha
        const sessoes = await SessaoTreino.findAll({
            where: { planilhaId: planilha.id },
            order: [['dataTreino', 'ASC']] // Ordena os treinos por data
        });

        res.status(200).json(sessoes);

    } catch (error) {
        console.error('❌ Erro ao buscar planilha do cliente:', error);
        res.status(500).json({ message: 'Erro ao buscar sua planilha de treino.' });
    }
});
// --------------------------------------------------------------------

// --- NOVA ROTA PARA O CLIENTE SALVAR O FEEDBACK DO TREINO ---
app.put('/api/sessoes-treino/:id/feedback', verifyToken, async (req, res) => {
    try {
        const sessaoId = req.params.id;
        const { recuperacao, intensidade } = req.body;

        // 1. Encontrar a sessão de treino pelo ID
        const sessao = await SessaoTreino.findByPk(sessaoId);

        if (!sessao) {
            return res.status(404).json({ message: 'Sessão de treino não encontrada.' });
        }
        
        // Futuramente, poderíamos adicionar uma verificação para garantir
        // que o usuário logado é o dono desta planilha de treino.

        // 2. Atualizar a sessão com os dados de feedback
        sessao.feedbackRecuperacao = recuperacao;
        sessao.feedbackIntensidade = intensidade;

        // 3. Salvar as alterações no banco de dados
        await sessao.save();

        res.status(200).json({ message: 'Feedback salvo com sucesso!', sessao });

    } catch (error) {
        console.error('❌ Erro ao salvar feedback do treino:', error);
        res.status(500).json({ message: 'Erro ao salvar seu feedback.' });
    }
});
// --------------------------------------------------------------------

// --- NOVA ROTA PROTEGIDA PARA ESTATÍSTICAS GERENCIAIS ---
app.get('/api/gerencial/estatisticas', verifyAdmin, async (req, res) => {
    try {
        // 1. Contar o número total de usuários
        const totalUsuarios = await Usuario.count();

        // 2. Contar usuários por papel (role)
        const contagemPorRole = await Usuario.findAll({
            attributes: ['role', [sequelize.fn('COUNT', sequelize.col('role')), 'total']],
            group: ['role']
        });

        // 3. Contar o número total de sessões de treino prescritas
        const totalSessoes = await SessaoTreino.count();

        // 4. Formata os dados para enviar uma resposta bonita para o front-end
        const estatisticas = {
            totalUsuarios,
            totalSessoes,
            usuariosPorRole: contagemPorRole.reduce((acc, item) => {
                // Transforma o array em um objeto mais fácil de usar, ex: { cliente: 10, prescritor: 2 }
                acc[item.role] = item.get('total');
                return acc;
            }, {})
        };

        // 5. Envia as estatísticas calculadas
        res.status(200).json(estatisticas);

    } catch (error) {
        console.error('❌ Erro ao buscar estatísticas gerenciais:', error);
        res.status(500).json({ message: 'Erro ao buscar estatísticas.' });
    }
});
// ----------------------------------------------------------------

// --- NOVA ROTA PARA SALVAR RESULTADOS DE TESTES DE PISTA ---
app.post('/api/avaliacoes/teste-de-pista', verifyToken, async (req, res) => {
    try {
        const usuarioId = req.user.id;
        // O front-end nos enviará o 'tipo' do teste e o 'valor' (distância ou tempo)
        const { tipo, valor } = req.body;

        let vo2maxCalculado = 0;

        // --- LÓGICA DE CÁLCULO BASEADA NO TIPO DE TESTE ---
        switch (tipo) {
            case 'cooper':
                // Para o teste de Cooper, 'valor' é a distância em metros percorrida em 12 minutos.
                const distanciaMetros = parseFloat(valor);
                vo2maxCalculado = (distanciaMetros - 504.9) / 44.73;
                break;

            case '2400m':
                // Para o teste de 2400m, 'valor' é o tempo em segundos.
                const tempoSegundos2400 = parseFloat(valor);
                // Para uma fórmula mais precisa, podemos buscar outros dados do usuário, como sexo e IMC.
                // Por enquanto, usaremos uma fórmula simplificada baseada na velocidade.
                // Velocidade em m/s
                const velocidade2400 = 2400 / tempoSegundos2400; 
                // Fórmula de conversão de velocidade para VO2máx (simplificada)
                vo2maxCalculado = (velocidade2400 * 60 * 0.2) + 3.5;
                break;
            
            case '3200m':
                // Para o teste de 3200m, 'valor' é o tempo em segundos.
                const tempoSegundos3200 = parseFloat(valor);
                const velocidade3200 = 3200 / tempoSegundos3200;
                vo2maxCalculado = (velocidade3200 * 60 * 0.2) + 3.5;
                break;

            default:
                return res.status(400).json({ message: 'Tipo de teste inválido.' });
        }

        if (vo2maxCalculado <= 0) {
            return res.status(400).json({ message: 'Valor de resultado inválido para o cálculo.' });
        }

        // Salva o resultado na mesma tabela 'avaliacoes'
        const novaAvaliacao = await Avaliacao.create({
            tipo: tipo, // Salva o tipo de teste (ex: 'cooper')
            vo2max: vo2maxCalculado,
            usuarioId
        });
        
        res.status(201).json({ message: 'Resultado do teste salvo com sucesso!', avaliacao: novaAvaliacao });

    } catch (error) {
        console.error('❌ Erro ao salvar resultado do teste:', error);
        res.status(500).json({ message: 'Erro ao processar o resultado do teste.' });
    }
});
// -------------------------------------------------------------

// --- NOVA ROTA PARA VERIFICAR O STATUS DE PREENCHIMENTO DO DASHBOARD DO CLIENTE ---
app.get('/api/cliente/dashboard-status', verifyToken, async (req, res) => {
    try {
        const usuarioId = req.user.id;

        // Fazemos uma verificação rápida em cada tabela relacionada
        const antropometria = await Antropometria.findOne({ where: { usuarioId }, attributes: ['id'] });
        const riscoACSM = await RiscoACSM.findOne({ where: { usuarioId }, attributes: ['id'] });
        const nivelAtividade = await NivelAtividade.findOne({ where: { usuarioId }, attributes: ['id'] });
        const estimativa = await Avaliacao.findOne({ where: { usuarioId, tipo: 'estimativa' }, attributes: ['id'] });
        const testeDePista = await Avaliacao.findOne({ where: { usuarioId, tipo: ['cooper', '2400m', '3200m'] }, attributes: ['id'] });
        const anamnese = await Anamnese.findOne({ where: { usuarioId }, attributes: ['id'] });
        // Adicione outras verificações aqui conforme novos formulários forem criados

        const status = {
            antropometria: !!antropometria, // Converte o resultado para true (se encontrou) ou false (se não)
            riscoACSM: !!riscoACSM,
            nivelAtividade: !!nivelAtividade,
            estimativa: !!estimativa,
            testeDePista: !!testeDePista,
            anamnese: !!anamnese
        };

        res.status(200).json(status);

    } catch (error) {
        console.error('❌ Erro ao buscar status do dashboard do cliente:', error);
        res.status(500).json({ message: 'Erro ao buscar status dos formulários.' });
    }
});
// ---------------------------------------------------------------------------------

// --- ROTA ATUALIZADA PARA VERIFICAR O STATUS DE PREENCHIMENTO ---
app.get('/api/cliente/dashboard-status', verifyToken, async (req, res) => {
    try {
        const usuarioId = req.user.id;

        const antropometria = await Antropometria.findOne({ where: { usuarioId }, attributes: ['id'] });
        const riscoACSM = await RiscoACSM.findOne({ where: { usuarioId }, attributes: ['id'] });
        const nivelAtividade = await NivelAtividade.findOne({ where: { usuarioId }, attributes: ['id'] });
        
        // --- NOVAS VERIFICAÇÕES ---
        const estimativa = await Avaliacao.findOne({ where: { usuarioId, tipo: 'estimativa' }, attributes: ['id'] });
        const testeDePista = await Avaliacao.findOne({ where: { usuarioId, tipo: ['cooper', '2400m', '3200m'] }, attributes: ['id'] });
        // ------------------------

        const status = {
            antropometria: !!antropometria,
            riscoACSM: !!riscoACSM,
            nivelAtividade: !!nivelAtividade,
            estimativa: !!estimativa, // <-- NOVO STATUS
            testeDePista: !!testeDePista, // <-- NOVO STATUS
        };

        res.status(200).json(status);

    } catch (error) {
        console.error('❌ Erro ao buscar status do dashboard do cliente:', error);
        res.status(500).json({ message: 'Erro ao buscar status dos formulários.' });
    }
});

// --- NOVA ROTA PARA O PRESCRITOR BUSCAR O HISTÓRICO DE TREINOS DE UM CLIENTE ---
app.get('/api/prescritor/cliente/:id/historico', verifyToken, async (req, res) => {
    try {
        const clienteId = req.params.id;

        // 1. Encontrar a planilha do cliente
        const planilha = await Planilha.findOne({ where: { clienteId } });

        if (!planilha) {
            // Se o cliente ainda não tem planilha, retorna uma lista vazia. Não é um erro.
            return res.status(200).json([]);
        }

        // 2. Buscar todas as sessões de treino daquela planilha
        const sessoes = await SessaoTreino.findAll({
            where: { planilhaId: planilha.id },
            order: [['dataTreino', 'DESC']] // Ordena para mostrar os treinos mais recentes primeiro
        });

        res.status(200).json(sessoes);

    } catch (error) {
        console.error('❌ Erro ao buscar histórico de treinos do cliente:', error);
        res.status(500).json({ message: 'Erro ao buscar o histórico de treinos.' });
    }
});
// ------------------------------------------------------------------

// Rota para BUSCAR os dados da anamnese do usuário logado
app.get('/api/anamnese', verifyToken, async (req, res) => {
    try {
        const dados = await Anamnese.findOne({
            where: { usuarioId: req.user.id }
        });

        if (!dados) {
            return res.status(404).json({ message: 'Nenhum dado de anamnese encontrado para este usuário.' });
        }

        res.status(200).json(dados);
    } catch (error) {
        console.error('❌ Erro ao buscar dados da anamnese:', error);
        res.status(500).json({ message: 'Erro ao buscar dados da anamnese.' });
    }
});

// Rota para SALVAR ou ATUALIZAR os dados da anamnese do usuário logado
app.post('/api/anamnese', verifyToken, async (req, res) => {
    try {
        const usuarioId = req.user.id;
        const dadosDoFormulario = req.body;

        // Procura se já existem dados para este usuário
        let dados = await Anamnese.findOne({ where: { usuarioId } });

        if (dados) {
            // Se existem, atualiza os dados
            await dados.update(dadosDoFormulario);
            res.status(200).json({ message: 'Anamnese atualizada com sucesso!', dados });
        } else {
            // Se não existem, cria um novo registro
            dados = await Anamnese.create({
                ...dadosDoFormulario, // Usa todos os dados enviados do formulário
                usuarioId // Vincula os dados ao usuário logado
            });
            res.status(201).json({ message: 'Anamnese salva com sucesso!', dados });
        }
    } catch (error) {
        console.error('❌ Erro ao salvar dados da anamnese:', error);
        res.status(500).json({ message: 'Erro ao salvar dados.' });
    }
});
// ----------------------------------------------------

// --- NOVA ROTA PARA BUSCAR DADOS CLIMÁTICOS PELO CEP ---
app.get('/api/clima/:cep', verifyToken, async (req, res) => {
    try {
        const { cep } = req.params;
        const apiKey = process.env.OPENWEATHER_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ message: 'Chave da API de clima não configurada no servidor.' });
        }

        // 1. Primeiro, usamos uma API para converter o CEP em coordenadas (latitude/longitude)
        // Usaremos a API gratuita ViaCEP para isso, focada no Brasil.
        const geoResponse = await axios.get(`https://viacep.com.br/ws/${cep}/json/`);
        const { localidade, uf } = geoResponse.data;

        if (!localidade) {
            return res.status(404).json({ message: 'CEP não encontrado.' });
        }

        // 2. Agora, usamos as coordenadas (ou nome da cidade) para buscar o clima no OpenWeatherMap
        // Nota: O plano gratuito não oferece médias históricas mensais, mas podemos buscar o clima atual.
        const weatherResponse = await axios.get(`https://api.openweathermap.org/data/2.5/weather`, {
            params: {
                q: `${localidade},${uf},BR`, // Busca por Cidade, Estado, País
                appid: apiKey,
                units: 'metric', // Para receber a temperatura em Celsius
                lang: 'pt_br'
            }
        });

        const { main, weather } = weatherResponse.data;

        const climaFormatado = {
            cidade: localidade,
            temperatura: main.temp,
            sensacaoTermica: main.feels_like,
            umidade: main.humidity,
            descricao: weather[0].description
        };

        res.status(200).json(climaFormatado);

    } catch (error) {
        console.error('❌ Erro ao buscar dados climáticos:', error.response ? error.response.data : error.message);
        res.status(500).json({ message: 'Erro ao buscar dados climáticos.' });
    }
});
// -------------------------------------------------------------------

// --- NOVA ROTA PARA O PRESCRITOR BUSCAR O HISTÓRICO DE TREINOS DE UM CLIENTE ---
app.get('/api/prescritor/cliente/:id/historico', verifyToken, async (req, res) => {
    try {
        const clienteId = req.params.id;

        // 1. Encontrar a planilha do cliente
        const planilha = await Planilha.findOne({ where: { clienteId } });

        if (!planilha) {
            // Se o cliente ainda não tem planilha, retorna uma lista vazia. Não é um erro.
            return res.status(200).json([]);
        }

        // 2. Buscar todas as sessões de treino daquela planilha
        const sessoes = await SessaoTreino.findAll({
            where: { planilhaId: planilha.id },
            order: [['dataTreino', 'DESC']] // Ordena para mostrar os treinos mais recentes primeiro
        });

        res.status(200).json(sessoes);

    } catch (error) {
        console.error('❌ Erro ao buscar histórico de treinos do cliente:', error);
        res.status(500).json({ message: 'Erro ao buscar o histórico de treinos.' });
    }
});
// ---------------------------------------------------------------------------------

// --- NOVA ROTA PARA ESTATÍSTICAS DO DASHBOARD DO PRESCRITOR ---
app.get('/api/prescritor/estatisticas', verifyToken, async (req, res) => {
    try {
        // O ID do prescritor vem do token do usuário logado
        const prescritorId = req.user.id;

        // 1. Contar o número total de clientes (planilhas) associados a este prescritor
        const totalClientes = await Planilha.count({
            where: { prescritorId: prescritorId }
        });

        // 2. Encontrar todas as planilhas deste prescritor para contar os treinos
        const planilhas = await Planilha.findAll({
            where: { prescritorId: prescritorId },
            attributes: ['id'] // Só precisamos dos IDs
        });

        const planilhaIds = planilhas.map(p => p.id);

        let totalSessoes = 0;
        if (planilhaIds.length > 0) {
            // 3. Contar o total de sessões de treino dentro de todas as planilhas encontradas
            totalSessoes = await SessaoTreino.count({
                where: {
                    planilhaId: planilhaIds
                }
            });
        }
        
        const estatisticas = {
            totalClientes,
            totalSessoes
        };

        res.status(200).json(estatisticas);

    } catch (error) {
        console.error('❌ Erro ao buscar estatísticas do prescritor:', error);
        res.status(500).json({ message: 'Erro ao buscar estatísticas.' });
    }
});
// ----------------------------------------------------------------------

/* --- NOVA ROTA PARA CRIAR UMA SESSÃO DE CHECKOUT STRIPE ---
app.post('/api/pagamentos/criar-checkout', verifyToken, async (req, res) => {
    try {
        const usuarioId = req.user.id;
        const usuario = await Usuario.findByPk(usuarioId);

        if (!usuario) {
            return res.status(404).json({ message: 'Usuário não encontrado.' });
        }

        // --- Definição do Produto/Preço ---
        // Em um sistema real, você teria um ID de preço definido no painel do Stripe.
        // Vamos usar um exemplo fixo aqui para um pagamento único de R$ 99,90.
        // **IMPORTANTE:** Crie um produto e um preço no seu painel Stripe (modo de teste)
        // e substitua 'price_SEU_ID_DE_PRECO_AQUI' pelo ID do preço real.
        const priceId = 'price_SEU_ID_DE_PRECO_AQUI'; // <-- SUBSTITUA PELO SEU PRICE ID DO STRIPE
        
        // --- URLs de Redirecionamento ---
        // O Stripe redirecionará o cliente para essas URLs após o pagamento.
        const YOUR_DOMAIN = 'http://localhost:3001'; // <-- Seu endereço do front-end

        // Cria a Sessão de Checkout no Stripe
        const session = await stripe.checkout.sessions.create({
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            mode: 'payment', // 'payment' para pagamento único, 'subscription' para recorrência
            success_url: `${YOUR_DOMAIN}/pagamento/sucesso?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${YOUR_DOMAIN}/pagamento/cancelado`,
            // Opcional: Passa o email do cliente para o Stripe
            customer_email: usuario.email, 
            // Opcional: Guarda o ID do nosso usuário no metadata do Stripe
            metadata: { 
                userId: usuario.id 
            }
        });

        // Envia a URL da sessão de volta para o front-end
        res.json({ url: session.url });

    } catch (error) {
        console.error('❌ Erro ao criar sessão de checkout:', error);
        res.status(500).json({ message: 'Erro ao iniciar o pagamento.' });
    }
});
*/ // FIM DO BLOCO COMENTADO-

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});