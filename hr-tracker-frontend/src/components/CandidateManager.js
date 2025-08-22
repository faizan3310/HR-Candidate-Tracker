import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  Upload, 
  Search, 
  Filter, 
  Download, 
  Edit3,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const CandidateManager = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  });
  const [filters, setFilters] = useState({
    search: '',
    status: 'all'
  });
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [bulkStatus, setBulkStatus] = useState('');

  const fetchCandidates = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.currentPage,
        limit: 10,
        search: filters.search,
        status: filters.status
      });

      const { data } = await axios.get(`/api/candidates?${params}`);
      setCandidates(data.candidates || []);
      setPagination({
        currentPage: data.currentPage || 1,
        totalPages: data.totalPages || 1,
        total: data.total || 0
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error fetching candidates');
    } finally {
      setLoading(false);
    }
  }, [pagination.currentPage, filters.search, filters.status]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const { data } = await axios.post('/api/candidates/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success(data.message || 'File uploaded successfully');
      fetchCandidates();
      event.target.value = '';
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleStatusUpdate = async (candidateId, status, notes = '') => {
    try {
      await axios.patch(`/api/candidates/${candidateId}/status`, { status, notes });

      setCandidates(prev =>
        prev.map(c => c._id === candidateId ? { ...c, status, notes } : c)
      );

      toast.success('Status updated successfully');
      setEditingCandidate(null);
    } catch {
      toast.error('Error updating status');
    }
  };

  const handleBulkStatusUpdate = async () => {
    if (!selectedCandidates.length || !bulkStatus) {
      toast.error('Please select candidates and a status');
      return;
    }

    try {
      await axios.patch('/api/candidates/bulk-status', {
        candidateIds: selectedCandidates,
        status: bulkStatus
      });

      toast.success('Bulk update completed');
      setSelectedCandidates([]);
      setBulkStatus('');
      fetchCandidates();
    } catch {
      toast.error('Bulk update failed');
    }
  };

  const handleExport = async () => {
    try {
      const params = new URLSearchParams({ status: filters.status });
      const response = await axios.get(`/api/candidates/export?${params}`, { responseType: 'blob' });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'candidates.xlsx';
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success('Export completed');
    } catch {
      toast.error('Export failed');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Shortlisted': return 'status-shortlisted';
      case 'Rejected': return 'status-rejected';
      case 'Interested': return 'status-interested';
      case 'Not Connected': return 'status-not-connected';
      default: return '';
    }
  };

  return (
    <div className="candidate-manager">
      {/* Header */}
      <div className="manager-header">
        <h1>Candidate Management</h1>
        <div className="header-actions">
          <label className="upload-button">
            <Upload />
            {uploading ? 'Uploading...' : 'Upload Excel'}
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              disabled={uploading}
              hidden
            />
          </label>
          <button onClick={handleExport} className="export-button" disabled={loading}>
            <Download /> Export
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPagination((p) => ({ ...p, currentPage: 1 }));
            fetchCandidates();
          }}
          className="search-form"
        >
          <div className="search-input">
            <Search />
            <input
              type="text"
              placeholder="Search candidates..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <button type="submit" disabled={loading}>Search</button>
        </form>

        <div className="status-filter">
          <Filter />
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="all">All Status</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Rejected">Rejected</option>
            <option value="Interested">Interested</option>
            <option value="Not Connected">Not Connected</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedCandidates.length > 0 && (
        <div className="bulk-actions">
          <span>{selectedCandidates.length} selected</span>
          <select value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value)}>
            <option value="">Select Status</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Rejected">Rejected</option>
            <option value="Interested">Interested</option>
            <option value="Not Connected">Not Connected</option>
          </select>
          <button onClick={handleBulkStatusUpdate}>Update Selected</button>
          <button onClick={() => setSelectedCandidates([])}>Clear</button>
        </div>
      )}

      {/* Table with horizontal scroll */}
      <div className="candidates-table" style={{ overflowX: 'auto' }}>
        {loading ? (
          <div className="loading">Loading candidates...</div>
        ) : (
          <table style={{ minWidth: '1200px' }}>
            <thead>
              <tr>
                <th style={{ minWidth: '50px' }}>
                  <input
                    type="checkbox"
                    checked={candidates.length > 0 && selectedCandidates.length === candidates.length}
                    onChange={(e) =>
                      setSelectedCandidates(
                        e.target.checked ? candidates.map(c => c._id) : []
                      )
                    }
                  />
                </th>
                <th style={{ minWidth: '180px' }}>Name</th>
                <th style={{ minWidth: '180px' }}>Email</th>
                <th style={{ minWidth: '120px' }}>Phone</th>
                <th style={{ minWidth: '100px' }}>Experience</th>
                <th style={{ minWidth: '320px' }}>Skills</th>
                <th style={{ minWidth: '150px' }}>Location</th>
                <th style={{ minWidth: '120px' }}>Status</th>
                <th style={{ minWidth: '180px' }}>Notes</th>
                <th style={{ minWidth: '100px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((candidate) => (
                <tr key={candidate._id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedCandidates.includes(candidate._id)}
                      onChange={(e) =>
                        setSelectedCandidates((prev) =>
                          e.target.checked
                            ? [...prev, candidate._id]
                            : prev.filter(id => id !== candidate._id)
                        )
                      }
                    />
                  </td>
                  <td>{candidate.name}</td>
                  <td>{candidate.email}</td>
                  <td>{candidate.phone}</td>
                  <td>{candidate.experience} years</td>
                  <td className="skills-cell">{candidate.skills}</td>
                  <td>{candidate.location}</td>
                  <td>
                    {editingCandidate === candidate._id ? (
                      <select
                        defaultValue={candidate.status}
                        onBlur={(e) => handleStatusUpdate(candidate._id, e.target.value, candidate.notes)}
                      >
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Interested">Interested</option>
                        <option value="Not Connected">Not Connected</option>
                      </select>
                    ) : (
                      <span className={`status-badge ${getStatusColor(candidate.status)}`}>
                        {candidate.status}
                      </span>
                    )}
                  </td>
                  <td className="notes-cell">
                    {editingCandidate === candidate._id ? (
                      <textarea
                        defaultValue={candidate.notes}
                        onBlur={(e) => handleStatusUpdate(candidate._id, candidate.status, e.target.value)}
                        placeholder="Add notes..."
                      />
                    ) : (
                      <span>{candidate.notes || 'No notes'}</span>
                    )}
                  </td>
                  <td>
                    {editingCandidate === candidate._id ? (
                      <button onClick={() => setEditingCandidate(null)} className="action-button cancel">
                        <X />
                      </button>
                    ) : (
                      <button onClick={() => setEditingCandidate(candidate._id)} className="action-button edit">
                        <Edit3 />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button
          onClick={() => setPagination((p) => ({ ...p, currentPage: p.currentPage - 1 }))}
          disabled={pagination.currentPage === 1 || loading}
        >
          <ChevronLeft /> Previous
        </button>
        <span>
          Page {pagination.currentPage} of {pagination.totalPages} ({pagination.total} total)
        </span>
        <button
          onClick={() => setPagination((p) => ({ ...p, currentPage: p.currentPage + 1 }))}
          disabled={pagination.currentPage === pagination.totalPages || loading}
        >
          Next <ChevronRight />
        </button>
      </div>
    </div>
  );
};

export default CandidateManager;