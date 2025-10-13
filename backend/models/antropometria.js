// backend/models/antropometria.js

const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const Usuario = require('./usuario'); // Precisamos importar o modelo Usuario para criar a relação

const Antropometria = sequelize.define('Antropometria', {
  // O id é criado automaticamente
  peso: {
    type: DataTypes.FLOAT, // Usamos FLOAT para números com casas decimais (ex: 75.5)
    allowNull: false
  },
  altura: {
    type: DataTypes.FLOAT, // Altura em metros (ex: 1.78)
    allowNull: false
  },
  percentualGordura: {
    type: DataTypes.FLOAT,
    allowNull: true // Este campo pode ser opcional
  },
  tempoDiarioDisponivel: {
    type: DataTypes.INTEGER, // Em minutos
    allowNull: true
  },
  diasSemanaDisponiveis: {
    type: DataTypes.STRING, // Ex: "seg,qua,sex"
    allowNull: true
  },
  // A CHAVE DO RELACIONAMENTO:
  // Esta coluna irá guardar o ID do usuário ao qual estes dados pertencem.
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Usuario, // Referencia o modelo 'Usuario'
      key: 'id'       // A chave estrangeira é o 'id' do Usuario
    }
  }
}, {
  tableName: 'antropometria'
});

// Definindo a associação (importante para o Sequelize entender a relação)
Usuario.hasOne(Antropometria, { foreignKey: 'usuarioId' });
Antropometria.belongsTo(Usuario, { foreignKey: 'usuarioId' });

module.exports = Antropometria;