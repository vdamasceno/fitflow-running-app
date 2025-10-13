// frontend/src/ClientList.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';

// RENOMEADO: O componente agora lida com 'Usuários', não 'Clientes'
function UserList() {
  // RENOMEADO: 'clients' virou 'users' para consistência
  const [users, setUsers] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  useEffect(() => {
    const fetchUsers = async () => { // RENOMEADO
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        // CORRIGIDO: URL aponta para /api/usuarios
        const response = await axios.get('http://localhost:3000/api/usuarios', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setUsers(response.data); // RENOMEADO
      } catch (error) {
        console.error("Erro ao buscar usuários:", error); // RENOMEADO
      } finally {
        setLoading(false);
      }
    };
    fetchUsers(); // RENOMEADO
  }, []);

  const handleDelete = async (userId) => { // RENOMEADO
    if (window.confirm('Tem certeza que deseja excluir este usuário?')) { // RENOMEADO
      try {
        const token = localStorage.getItem('token');
        // CORRIGIDO: URL aponta para /api/usuarios
        await axios.delete(`http://localhost:3000/api/usuarios/${userId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setUsers(users.filter(user => user.id !== userId)); // RENOMEADO
        alert('Usuário excluído com sucesso!'); // RENOMEADO
      } catch (error) {
        console.error("Erro ao excluir usuário:", error); // RENOMEADO
        alert('Não foi possível excluir o usuário.'); // RENOMEADO
      }
    }
  };

  const handleEditClick = (user) => { // RENOMEADO
    setEditingId(user.id);
    setEditFormData({ ...user });
  };

  const handleCancelClick = () => {
    setEditingId(null);
  };

  const handleEditFormChange = (event) => {
    const { name, value } = event.target;
    setEditFormData(prevData => ({ ...prevData, [name]: value }));
  };

  const handleUpdateSubmit = async (event) => {
    event.preventDefault();
    try {
      const token = localStorage.getItem('token');
      // CORRIGIDO: URL aponta para /api/usuarios
      const response = await axios.put(
        `http://localhost:3000/api/usuarios/${editingId}`,
        editFormData,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const updatedUsers = users.map(user => // RENOMEADO
        user.id === editingId ? response.data.usuario : user
      );
      setUsers(updatedUsers); // RENOMEADO
      setEditingId(null);
      alert(response.data.message);
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error); // RENOMEADO
      alert('Não foi possível atualizar o usuário.'); // RENOMEADO
    }
  };

  if (loading) {
    return <p>Carregando usuários...</p>; // RENOMEADO
  }

  return (
    <div style={{ marginTop: '40px', borderTop: '1px solid white', paddingTop: '20px' }}>
      <h2>Painel do Prescritor - Usuários Cadastrados</h2> {/* RENOMEADO */}
      <form onSubmit={handleUpdateSubmit}>
        <table border="1" style={{ width: '100%', textAlign: 'left' }}>
          <thead>
            <tr>
              <th>Nome</th>
              <th>Email</th>
              <th>WhatsApp</th>
              <th>Experiência</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => ( // RENOMEADO
              <tr key={user.id}>
                {editingId === user.id ? (
                  <>
                    <td><input type="text" name="nome" value={editFormData.nome} onChange={handleEditFormChange} required /></td>
                    <td><input type="email" name="email" value={editFormData.email} onChange={handleEditFormChange} required /></td>
                    <td><input type="text" name="whatsapp" value={editFormData.whatsapp} onChange={handleEditFormChange} required /></td>
                    <td>
                      <select name="experiencia" value={editFormData.experiencia} onChange={handleEditFormChange}>
                        <option value="iniciante">Iniciante</option>
                        <option value="intermediario">Intermediário</option>
                        <option value="avancado">Avançado</option>
                        <option value="atleta">Atleta</option>
                      </select>
                    </td>
                    <td>
                      <button type="submit">Salvar</button>
                      <button type="button" onClick={handleCancelClick}>Cancelar</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{user.nome}</td>
                    <td>{user.email}</td>
                    <td>{user.whatsapp}</td>
                    <td>{user.experiencia}</td>
                    <td>
                      <button type="button" onClick={() => handleEditClick(user)}>Editar</button>
                      <button type="button" onClick={() => handleDelete(user.id)}>Excluir</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </form>
    </div>
  );
}

export default UserList; // RENOMEADO