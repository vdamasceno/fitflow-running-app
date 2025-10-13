// backend/models/usuario.js

const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Usuario = sequelize.define('Usuario', { // <-- MUDOU DE Cliente PARA Usuario
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: { isEmail: true }
  },
  whatsapp: {
    type: DataTypes.STRING,
    allowNull: false
  },
  experiencia: {
    type: DataTypes.STRING,
    allowNull: false
  },
  senha: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'cliente'
  },
  // --- NOVOS CAMPOS ESSENCIAIS ---
  dataNascimento: {
    type: DataTypes.DATEONLY, // Usamos DATEONLY para armazenar apenas a data
    allowNull: true // Pode ser nulo inicialmente para não quebrar usuários antigos
  },
  sexo: {
    type: DataTypes.STRING, // 'masculino' ou 'feminino'
    allowNull: true
  }
  // -----------------------------
}, {
  tableName: 'usuarios' // <-- Força o nome da tabela a ser 'usuarios'
});

module.exports = Usuario; // <-- MUDOU DE Cliente PARA Usuario