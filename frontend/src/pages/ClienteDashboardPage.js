// frontend/src/pages/ClienteDashboardPage.js
import React from 'react';
import AntropometriaForm from '../components/AntropometriaForm';
import AcsmForm from '../components/AcsmForm'; // <-- 1. IMPORTAR
import AtividadeFisicaForm from '../components/AtividadeFisicaForm'; // <-- 1. IMPORTAR


function ClienteDashboardPage() {
  // No futuro, podemos verificar qual o role do usuário para mostrar o conteúdo certo
  
  return (
    <div>
      <h1>Área do Cliente</h1>
      <p>Bem-vindo! Por favor, preencha ou atualize suas informações abaixo.</p>
      <AntropometriaForm />
      {/* Aqui entrarão os outros formulários (ACSM, Nível de Atividade, etc.) */}
      <AcsmForm /> {/* <-- 2. ADICIONAR O NOVO COMPONENTE */}
      <AtividadeFisicaForm /> {/* <-- 2. ADICIONAR O NOVO COMPONENTE */}
    </div>
  );
}

export default ClienteDashboardPage;