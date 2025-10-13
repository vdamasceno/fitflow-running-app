// frontend/src/pages/DashboardPrescritorPage.js
import React from 'react';
import ClientList from '../ClientList'; // Importa o componente que já temos

function DashboardPrescritorPage() {
  return (
    <div>
      {/* Podemos adicionar outros elementos do dashboard aqui no futuro */}
      <ClientList />
    </div>
  );
}

export default DashboardPrescritorPage;