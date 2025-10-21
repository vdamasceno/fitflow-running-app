// backend/models/sessaoTreino.js
const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const Planilha = require('./planilha');

const SessaoTreino = sequelize.define('SessaoTreino', {
  dataTreino: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  aquecimento: { // Campo aberto para descrição
    type: DataTypes.TEXT
  },
  partePrincipal: { // Usamos JSONB para guardar dados estruturados
    type: DataTypes.JSONB // Ex: { distancia: '5km', pace: '6:00/km', detalhes: '...' }
  },
  voltaCalma: { // Campo aberto para descrição
    type: DataTypes.TEXT
  },
  planilhaId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Planilha,
      key: 'id'
    }
  },
  // --- NOVOS CAMPOS PARA O FEEDBACK ---
  feedbackRecuperacao: { // Valor de 0 a 5
    type: DataTypes.INTEGER,
    allowNull: true // Permite nulo, pois o feedback é dado após o treino
  },
  feedbackIntensidade: { // Valor de 0 a 10
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'sessoes_treino'
});

// Associação
Planilha.hasMany(SessaoTreino, { foreignKey: 'planilhaId' });
SessaoTreino.belongsTo(Planilha, { foreignKey: 'planilhaId' });

module.exports = SessaoTreino;