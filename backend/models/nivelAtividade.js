// backend/models/nivelAtividade.js

const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const Usuario = require('./usuario');

const NivelAtividade = sequelize.define('NivelAtividade', {
  // Dados inseridos pelo usuário
  horasSentado: { type: DataTypes.FLOAT },
  diasAtivModerada: { type: DataTypes.INTEGER },
  horasAtivModerada: { type: DataTypes.INTEGER },
  minutosAtivModerada: { type: DataTypes.INTEGER },
  diasAtivVigorosa: { type: DataTypes.INTEGER },
  horasAtivVigorosa: { type: DataTypes.INTEGER },
  minutosAtivVigorosa: { type: DataTypes.INTEGER },

  // Dados calculados pelo servidor
  totalAtivModerada: { type: DataTypes.FLOAT },
  totalAtivVigorosa: { type: DataTypes.FLOAT },
  totalGeralAtividade: { type: DataTypes.FLOAT },
  classificacaoAtividade: { // 1: Sedentário, 2: Pouco ativo, 3: Ativo, 4: Muito ativo, 5: Extremamente ativo
    type: DataTypes.INTEGER
  },

  // Chave Estrangeira
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Usuario,
      key: 'id'
    },
    unique: true
  }
}, {
  tableName: 'nivel_atividade'
});

// Associação com o modelo Usuario
Usuario.hasOne(NivelAtividade, { foreignKey: 'usuarioId' });
NivelAtividade.belongsTo(Usuario, { foreignKey: 'usuarioId' });

module.exports = NivelAtividade;