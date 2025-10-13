// frontend/src/pages/LoginPage.js
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // <-- 1. IMPORTAR

function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    senha: ''
  });
  const navigate = useNavigate(); // <-- 2. INICIALIZAR O HOOK

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:3000/api/login', formData);
      localStorage.setItem('token', response.data.token);
      alert(response.data.message);
      
      // 3. REDIRECIONAR APÓS O LOGIN
      // No futuro, podemos verificar o 'role' do usuário aqui para redirecionar
      // para a página do prescritor ou do cliente. Por enquanto, vai para o cliente.
      navigate('/cliente/dashboard'); 

    } catch (error) {
      console.error("Erro no login:", error);
      alert(error.response?.data?.message || "Houve um erro ao tentar fazer login.");
    }
  };

  // ... (o return com o formulário continua o mesmo)
  return (
    <div>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Email:</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} required />
        </div>
        <div>
          <label>Senha:</label>
          <input type="password" name="senha" value={formData.senha} onChange={handleChange} required />
        </div>
        <button type="submit">Entrar</button>
      </form>
    </div>
  );
}

export default LoginPage;