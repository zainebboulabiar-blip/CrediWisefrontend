import React, { useState } from 'react';
import ClientForm from '@/components/ClientForm';
import ClientManagement from '@/pages/ClientManagement';
import './ClientPage.css';

const ClientPage = () => {
  const [mode, setMode] = useState('list'); // 'list' or 'add'
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSuccess = () => {
    setMode('list');
    setRefreshKey(prev => prev + 1);
  };

  const handleCancel = () => {
    setMode('list');
  };

  return (
    <div className="client-page-wrapper">
      {mode === 'add' ? (
        <div className="client-form-page">
          <h1>Ajouter un Nouveau Client</h1>
          <ClientForm
            onSuccess={handleSuccess}
            onCancel={handleCancel}
          />
        </div>
      ) : (
        <div className="client-list-page">
          <button
            className="btn btn-primary btn-add"
            onClick={() => setMode('add')}
          >
            + Ajouter un Client
          </button>
          <ClientManagement key={refreshKey} />
        </div>
      )}
    </div>
  );
};

export default ClientPage;
