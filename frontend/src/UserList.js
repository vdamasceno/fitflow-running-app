// frontend/src/UserList.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom'; // <-- PASSO 1: IMPORTAÇÃO DO LINK
// --- NOVAS IMPORTAÇÕES DO MUI PARA A TABELA ---
import { 
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
    Paper, Button, Box, Typography, TextField
} from '@mui/material';
// ---------------------------------------------

function UserList() {
  const [users, setUsers] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:3000/api/usuarios', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setUsers(response.data);
      } catch (error) {
        console.error("Erro ao buscar usuários:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const handleDelete = async (userId) => {
    if (window.confirm('Tem certeza que deseja excluir este usuário?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:3000/api/usuarios/${userId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setUsers(users.filter(user => user.id !== userId));
        alert('Usuário excluído com sucesso!');
      } catch (error) {
        console.error("Erro ao excluir usuário:", error);
        alert('Não foi possível excluir o usuário.');
      }
    }
  };

  const handleEditClick = (user) => {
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
      const response = await axios.put(
        `http://localhost:3000/api/usuarios/${editingId}`,
        editFormData,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );
      const updatedUsers = users.map(user =>
        user.id === editingId ? response.data.usuario : user
      );
      setUsers(updatedUsers);
      setEditingId(null);
      alert(response.data.message);
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      alert('Não foi possível atualizar o usuário.');
    }
  };

  if (loading) {
    return <Typography>Carregando usuários...</Typography>;
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Typography component="h2" variant="h5" color="primary" gutterBottom>
        Usuários Cadastrados
      </Typography>
      {/* TableContainer com Paper dá a elevação e o fundo branco */}
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="tabela de usuários">
          <TableHead>
            <TableRow>
              {/* TableCell em TableHead já vem em negrito */}
              <TableCell>Nome</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>WhatsApp</TableCell>
              <TableCell>Experiência</TableCell>
              <TableCell align="right">Ações</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                {editingId === user.id ? (
                  // --- MODO DE EDIÇÃO COM TEXTFIELD ---
                  <>
                    <TableCell>
                      <TextField size="small" name="nome" value={editFormData.nome} onChange={handleEditFormChange} />
                    </TableCell>
                    <TableCell>
                      <TextField size="small" name="email" value={editFormData.email} onChange={handleEditFormChange} />
                    </TableCell>
                    <TableCell>
                      <TextField size="small" name="whatsapp" value={editFormData.whatsapp} onChange={handleEditFormChange} />
                    </TableCell>
                    <TableCell>
                      <TextField size="small" name="experiencia" value={editFormData.experiencia} onChange={handleEditFormChange} />
                    </TableCell>
                    <TableCell align="right">
                      <Button variant="contained" size="small" onClick={handleUpdateSubmit} sx={{ mr: 1 }}>Salvar</Button>
                      <Button variant="outlined" size="small" onClick={handleCancelClick}>Cancelar</Button>
                    </TableCell>
                  </>
                ) : (
                  // --- MODO DE VISUALIZAÇÃO ---
                  <>
                    <TableCell component="th" scope="row">
                      <Link to={`/prescritor/cliente/${user.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                        {user.nome}
                      </Link>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.whatsapp}</TableCell>
                    <TableCell>{user.experiencia}</TableCell>
                    <TableCell align="right">
                      <Button variant="outlined" size="small" onClick={() => handleEditClick(user)} sx={{ mr: 1 }}>Editar</Button>
                      <Button variant="outlined" color="error" size="small" onClick={() => handleDelete(user.id)}>Excluir</Button>
                    </TableCell>
                  </>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default UserList;