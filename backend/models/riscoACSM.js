// backend/models/riscoACSM.js

const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const Usuario = require('./usuario');

const RiscoACSM = sequelize.define('RiscoACSM', {
  // O id é criado automaticamente
  // Bloco de Sinais e Sintomas
  dorPeitoRepouso: { type: DataTypes.BOOLEAN, allowNull: false },
  dorPeitoEsforco: { type: DataTypes.BOOLEAN, allowNull: false },
  tontura: { type: DataTypes.BOOLEAN, allowNull: false },
  inchaçoTornozelo: { type: DataTypes.BOOLEAN, allowNull: false },
  batimentoCardiacoIrregular: { type: DataTypes.BOOLEAN, allowNull: false },
  queimacaoPernas: { type: DataTypes.BOOLEAN, allowNull: false },

  // Bloco de Doenças Conhecidas
  infarto: { type: DataTypes.BOOLEAN, allowNull: false },
  cirurgiaCardiaca: { type: DataTypes.BOOLEAN, allowNull: false },
  marcapasso: { type: DataTypes.BOOLEAN, allowNull: false },
  doencaValvular: { type: DataTypes.BOOLEAN, allowNull: false },
  insuficienciaCardiaca: { type: DataTypes.BOOLEAN, allowNull: false },
  transplanteCardiaco: { type: DataTypes.BOOLEAN, allowNull: false },
  doencaCongenita: { type: DataTypes.BOOLEAN, allowNull: false },
  diabetes: { type: DataTypes.BOOLEAN, allowNull: false },
  doencaRenal: { type: DataTypes.BOOLEAN, allowNull: false },
  
  // Chave Estrangeira para o relacionamento
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Usuario,
      key: 'id'
    },
    unique: true // Garante que cada usuário só pode ter UM questionário
  }
}, {
  tableName: 'risco_acsm'
});

// Definindo a associação
Usuario.hasOne(RiscoACSM, { foreignKey: 'usuarioId' });
RiscoACSM.belongsTo(Usuario, { foreignKey: 'usuarioId' });

module.exports = RiscoACSM;