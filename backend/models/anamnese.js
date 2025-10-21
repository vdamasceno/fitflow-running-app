// backend/models/anamnese.js

const { DataTypes } = require('sequelize');
const sequelize = require('../database');
const Usuario = require('./usuario');

const Anamnese = sequelize.define('Anamnese', {
  // Anamnese Geral
  praticaAtividadeFisica: { type: DataTypes.BOOLEAN },
  quaisAtividades: { type: DataTypes.TEXT },
  haQuantoTempo: { type: DataTypes.STRING },
  
  // Experiência
  experienciaAlongamento: { type: DataTypes.INTEGER }, // Escala 0-5
  experienciaPedagogicos: { type: DataTypes.INTEGER }, // Escala 0-5
  
  // Histórico Médico
  restricaoMedica: { type: DataTypes.BOOLEAN },
  possuiAlergia: { type: DataTypes.BOOLEAN },
  lesaoRecente: { type: DataTypes.BOOLEAN },
  historicoDoencasCronicas: { type: DataTypes.JSONB }, // Guarda um objeto como { hipertensao: true, diabetes: false }
  usoMedicamentoContinuo: { type: DataTypes.BOOLEAN },
  quaisMedicamentos: { type: DataTypes.TEXT },
  fezCirurgia: { type: DataTypes.BOOLEAN },
  qualCirurgia: { type: DataTypes.TEXT },

  // Hábitos e Estilo de Vida
  fuma: { type: DataTypes.BOOLEAN },
  cigarrosPorDia: { type: DataTypes.INTEGER },
  consomeBebidaAlcoolica: { type: DataTypes.BOOLEAN },
  frequenciaBebidaAlcoolica: { type: DataTypes.STRING },
  refeicoesPorDia: { type: DataTypes.INTEGER },
  acompanhamentoNutricional: { type: DataTypes.BOOLEAN },
  segueDietaEspecifica: { type: DataTypes.BOOLEAN },
  tiposExerciciosGosta: { type: DataTypes.TEXT },
  rotinaSono: { type: DataTypes.STRING },
  locaisTreinamento: { type: DataTypes.JSONB }, // Guarda { pista: true, rua: false }
  cep: { type: DataTypes.STRING },

  // Metas
  metaPrincipal: { type: DataTypes.STRING }, // 'distancia', 'competicao', 'pace'
  metaDistancia: { type: DataTypes.STRING },
  metaCompeticaoData: { type: DataTypes.DATEONLY },
  metaCompeticaoDistancia: { type: DataTypes.STRING },
  metaPaceRitmo: { type: DataTypes.STRING },
  metaPaceDistancia: { type: DataTypes.STRING },

  // Chave Estrangeira
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Usuario, key: 'id' },
    unique: true
  }
}, {
  tableName: 'anamneses'
});

// Associação
Usuario.hasOne(Anamnese, { foreignKey: 'usuarioId' });
Anamnese.belongsTo(Usuario, { foreignKey: 'usuarioId' });

module.exports = Anamnese;