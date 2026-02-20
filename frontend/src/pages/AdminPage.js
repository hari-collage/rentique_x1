import React, { useState, useEffect } from 'react';
import { getCategories, createCategory, deleteCategory } from '../utils/api';
import { FaPlus, FaTrash, FaFolder, FaChartLine, FaUsers, FaTools } from 'react-icons/fa';
import toast from 'react-hot-toast';

const AdminPage = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newCat, setNewCat] = useState({ category_name: '', description: '', icon: '' });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await getCategories();
            setCategories(res.data.categories);
        } catch (err) {
            toast.error('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    const handleAddCategory = async (e) => {
        e.preventDefault();
        if (!newCat.category_name) return toast.error('Name is required');

        setSubmitting(true);
        try {
            await createCategory(newCat);
            toast.success('Category created!');
            setNewCat({ category_name: '', description: '', icon: '' });
            fetchCategories();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create category');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteCategory = async (id) => {
        if (!window.confirm('Are you sure you want to delete this category?')) return;

        try {
            await deleteCategory(id);
            toast.success('Category deleted');
            fetchCategories();
        } catch (err) {
            toast.error('Failed to delete category');
        }
    };

    return (
        <div className="container section">
            <div className="page-title">
                <h1>Admin Control Panel</h1>
                <p>Manage application settings, categories, and oversight</p>
            </div>

            <div className="grid-3 mb-3">
                <div className="card card-body text-center">
                    <div style={{ fontSize: '2rem', color: 'var(--primary)', marginBottom: 10 }}><FaFolder /></div>
                    <h3>{categories.length}</h3>
                    <p className="text-muted">Categories</p>
                </div>
                <div className="card card-body text-center" style={{ opacity: 0.6 }}>
                    <div style={{ fontSize: '2rem', color: 'var(--success)', marginBottom: 10 }}><FaUsers /></div>
                    <h3>—</h3>
                    <p className="text-muted">User Management (Coming Soon)</p>
                </div>
                <div className="card card-body text-center" style={{ opacity: 0.6 }}>
                    <div style={{ fontSize: '2rem', color: 'var(--accent)', marginBottom: 10 }}><FaChartLine /></div>
                    <h3>—</h3>
                    <p className="text-muted">Analytics (Coming Soon)</p>
                </div>
            </div>

            <div className="grid-2-1">
                <div>
                    <div className="card">
                        <div className="card-header">
                            <FaFolder style={{ marginRight: 8 }} /> Manage Categories
                        </div>
                        <div className="card-body">
                            {loading ? (
                                <div className="text-center py-2"><div className="spinner" /></div>
                            ) : categories.length === 0 ? (
                                <p className="text-center text-muted py-2">No categories found</p>
                            ) : (
                                <div className="table-responsive">
                                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--border)' }}>
                                                <th style={{ padding: '12px 8px' }}>Icon</th>
                                                <th style={{ padding: '12px 8px' }}>Name</th>
                                                <th style={{ padding: '12px 8px' }}>Description</th>
                                                <th style={{ padding: '12px 8px', textAlign: 'right' }}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {categories.map(cat => (
                                                <tr key={cat._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                                    <td style={{ padding: '12px 8px', fontSize: '1.2rem' }}>{cat.icon || '📁'}</td>
                                                    <td style={{ padding: '12px 8px' }}><strong>{cat.category_name}</strong></td>
                                                    <td style={{ padding: '12px 8px' }}><small className="text-muted">{cat.description}</small></td>
                                                    <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                                                        <button
                                                            onClick={() => handleDeleteCategory(cat._id)}
                                                            className="btn btn-ghost btn-sm"
                                                            style={{ color: 'var(--danger)' }}
                                                            title="Delete Category"
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div>
                    <div className="card">
                        <div className="card-header">
                            <FaPlus style={{ marginRight: 8 }} /> Add New Category
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleAddCategory}>
                                <div className="form-group">
                                    <label className="form-label">Category Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. Traditional Wear"
                                        value={newCat.category_name}
                                        onChange={(e) => setNewCat({ ...newCat, category_name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-control"
                                        placeholder="Brief description..."
                                        value={newCat.description}
                                        onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                                        rows="2"
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Icon (Emoji)</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="e.g. 👗"
                                        value={newCat.icon}
                                        onChange={(e) => setNewCat({ ...newCat, icon: e.target.value })}
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                                    {submitting ? 'Creating...' : <><FaPlus size={12} style={{ marginRight: 6 }} /> Create Category</>}
                                </button>
                            </form>
                        </div>
                    </div>

                    <div className="card card-body mt-2" style={{ background: 'var(--primary-light)', borderColor: 'var(--primary)' }}>
                        <div className="flex-gap" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                            <FaTools /> <span>System Info</span>
                        </div>
                        <p style={{ fontSize: '0.85rem', marginTop: 8 }}>
                            Admin access granted. Action logs are being recorded for security purposes.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminPage;
