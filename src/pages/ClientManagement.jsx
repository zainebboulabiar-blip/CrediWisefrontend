import React, { useState, useEffect } from 'react';
import { clientService } from '@/services/api';
import ClientForm from '@/components/ClientForm';
import './ClientManagement.css';

const ClientManagement = () => {
  const [clients, setClients] = useState([]);
  const [filteredClients, setFilteredClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [editingId, setEditingId] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Charger les clients
  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoading(true);
        const response = await clientService.getAllClients();
        setClients(response.data || []);
        setFilteredClients(response.data || []);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Erreur lors du chargement des clients');
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, []);

  // Filtrer les clients
  useEffect(() => {
    const filtered = clients.filter(client =>
      `${client.firstName} ${client.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.cin?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.companyName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredClients(filtered);
    setCurrentPage(1);
  }, [searchTerm, clients]);

  // Pagination
  const totalPages = Math.ceil(filteredClients.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const endIdx = startIdx + itemsPerPage;
  const paginatedClients = filteredClients.slice(startIdx, endIdx);

  const handleDelete = async (clientId) => {
    try {
      await clientService.deleteClient(clientId);
      setClients(clients.filter(c => c.id !== clientId));
      setDeleteConfirm(null);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Erreur lors de la suppression');
    }
  };

  const handleEditSuccess = () => {
    setEditingId(null);
    // Recharger la liste
    const fetchClients = async () => {
      try {
        const response = await clientService.getAllClients();
        setClients(response.data || []);
      } catch (err) {
        console.error('Erreur lors de la rechargement des clients', err);
      }
    };
    fetchClients();
  };

  if (editingId) {
    return (
      <div className="client-management-edit">
        <button className="btn-back" onClick={() => setEditingId(null)}>
          ← RETOUR À LA LISTE
        </button>
        <h2>Modifier le Client</h2>
        <ClientForm
          clientId={editingId}
          onSuccess={handleEditSuccess}
          onCancel={() => setEditingId(null)}
        />
      </div>
    );
  }

  return (
    <div className="client-management-wrapper">
      {error && <div className="management-error-message">{error}</div>}

      <div className="management-header">
        <h1>Gestion des Clients</h1>
        <div className="search-box">
          <input
            type="text"
            placeholder="Rechercher par nom, email, CIN ou entreprise..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="loading-spinner">Chargement des clients...</div>
        </div>
      ) : (
        <>
          {filteredClients.length === 0 ? (
            <div className="empty-state">
              <p>Aucun client trouvé</p>
              {searchTerm && <p className="empty-hint">Essayez une autre recherche</p>}
            </div>
          ) : (
            <>
              <div className="results-info">
                Affichage {startIdx + 1} à {Math.min(endIdx, filteredClients.length)} sur {filteredClients.length} clients
              </div>

              <div className="table-responsive">
                <table className="clients-table">
                  <thead>
                    <tr>
                      <th>Prénom & Nom</th>
                      <th>Email</th>
                      <th>Téléphone</th>
                      <th>CIN</th>
                      <th>Entreprise</th>
                      <th>Agence</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedClients.map((client) => (
                      <tr key={client.id}>
                        <td className="name-cell">
                          <strong>{client.firstName} {client.lastName}</strong>
                        </td>
                        <td>{client.email || '-'}</td>
                        <td>{client.primaryPhone || '-'}</td>
                        <td>{client.cin || '-'}</td>
                        <td>{client.companyName || '-'}</td>
                        <td>{client.agency?.name || '-'}</td>
                        <td className="actions-cell">
                          <button
                            className="btn-action btn-edit"
                            onClick={() => setEditingId(client.id)}
                            title="Modifier"
                          >
                            ✎ Modifier
                          </button>
                          <button
                            className="btn-action btn-delete"
                            onClick={() => setDeleteConfirm(client.id)}
                            title="Supprimer"
                          >
                            ✕ Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    Précédent
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      className={`pagination-btn ${currentPage === page ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Suivant
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* Modal de confirmation de suppression */}
      {deleteConfirm && (
        <div className="delete-modal">
          <div className="modal-content">
            <h3>Confirmer la suppression</h3>
            <p>Êtes-vous sûr de vouloir supprimer ce client?</p>
            <div className="modal-actions">
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(deleteConfirm)}
              >
                Supprimer
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteConfirm(null)}
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientManagement;
