// backend/models/planilha.js
const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const Usuario = require('./usuario');

const Planilha = sequelize.define('Planilha', {
  nome: { // Ex: "Plano de Outubro 2025", "Preparação para 10k"
    type: DataTypes.STRING,
    allowNull: false
  },
  dataInicio: {
    type: DataTypes.DATEONLY
  },
  dataFim: {
    type: DataTypes.DATEONLY
  },
  clienteId: { // O ID do cliente (aluno)
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Usuario, key: 'id' }
  },
  prescritorId: { // O ID do prescritor que criou a planilha
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Usuario, key: 'id' }
  }
}, {
  tableName: 'planilhas'
});

// Associações
Usuario.hasMany(Planilha, { foreignKey: 'clienteId', as: 'planilhasCliente' });
Usuario.hasMany(Planilha, { foreignKey: 'prescritorId', as: 'planilhasPrescritor' });
Planilha.belongsTo(Usuario, { foreignKey: 'clienteId', as: 'cliente' });
Planilha.belongsTo(Usuario, { foreignKey: 'prescritorId', as: 'prescritor' });

module.exports = Planilha;