// backend/database.js

const { Sequelize } = require('sequelize');

// Configure os detalhes da sua conexão com o PostgreSQL aqui
const sequelize = new Sequelize('fitflow_db', 'postgres', '1234', {
  host: 'localhost',
  dialect: 'postgres'
});

// Testa a conexão com o banco de dados
async function testarConexao() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexão com o banco de dados estabelecida com sucesso.');
  } catch (error) {
    console.error('❌ Não foi possível conectar ao banco de dados:', error);
  }
}

testarConexao();

module.exports = sequelize;