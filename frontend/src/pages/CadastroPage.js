// frontend/src/pages/CadastroPage.js
import React, { useState } from 'react';
import axios from 'axios';

function CadastroPage() {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    whatsapp: '',
    experiencia: 'iniciante',
    senha: '',
    dataNascimento: '',
    sexo: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:3000/api/usuarios/registrar', formData);
      alert(response.data.message);
      // Limpa o formulário após o sucesso
      setFormData({
        nome: '', email: '', whatsapp: '', experiencia: 'iniciante',
        senha: '', dataNascimento: '', sexo: ''
      });
    } catch (error) {
      console.error("Erro ao cadastrar usuário:", error);
      alert("Houve um erro ao tentar cadastrar. Tente novamente.");
    }
  };

  return (
    <div>
      <h1>Cadastro de Usuário - FitFlow</h1>
      <form onSubmit={handleSubmit}>
        {/* --- CAMPOS ANTIGOS RESTAURADOS --- */}
        <div>
          <label>Nome Completo:</label>
          <input type="text" name="nome" value={formData.nome} onChange={handleChange} required />
        </div>
        <div>
          <label>Email:</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required />
        </div>
        <div>
          <label>WhatsApp:</label>
          <input type="tel" name="whatsapp" value={formData.whatsapp} onChange={handleChange} required />
        </div>
        <div>
          <label>Nível de Experiência:</label>
          <select name="experiencia" value={formData.experiencia} onChange={handleChange}>
            <option value="iniciante">Iniciante</option>
            <option value="intermediario">Intermediário</option>
            <option value="avancado">Avançado</option>
            <option value="atleta">Atleta</option>
          </select>
        </div>
        {/* ---------------------------------- */}
        
        {/* --- CAMPOS NOVOS --- */}
        <div>
          <label>Data de Nascimento:</label>
          <input type="date" name="dataNascimento" value={formData.dataNascimento} onChange={handleChange} />
        </div>
        <div>
          <label>Sexo:</label>
          <select name="sexo" value={formData.sexo} onChange={handleChange}>
            <option value="">Selecione...</option>
            <option value="masculino">Masculino</option>
            <option value="feminino">Feminino</option>
          </select>
        </div>
        <div>
          <label>Senha:</label>
          <input type="password" name="senha" value={formData.senha} onChange={handleChange} required />
        </div>
        <button type="submit">Cadastrar</button>
      </form>
    </div>
  );
}

export default CadastroPage;