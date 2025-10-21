// backend/models/avaliacao.js

const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const Usuario = require('./usuario');

const Avaliacao = sequelize.define('Avaliacao', {
  tipo: { // Ex: 'estimativa', 'teste_cooper', etc.
    type: DataTypes.STRING,
    allowNull: false
  },
  vo2max: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  dataAvaliacao: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW
  },
  // Chave Estrangeira
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Usuario,
      key: 'id'
    }
  }
}, {
  tableName: 'avaliacoes'
});

// Associação com o modelo Usuario
Usuario.hasMany(Avaliacao, { foreignKey: 'usuarioId' });
Avaliacao.belongsTo(Usuario, { foreignKey: 'usuarioId' });

module.exports = Avaliacao;