// frontend/src/components/ProtectedRoute.js
import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ element }) {
  const token = localStorage.getItem('token');

  if (!token) {
    // Se não há token, redireciona para a página de login
    return <Navigate to="/login" />;
  }

  // Se há token, renderiza o elemento (a página) que foi passado
  return element;
}

export default ProtectedRoute;