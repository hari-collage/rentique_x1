import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getShop } from '../utils/api';
import ItemCard from '../components/items/ItemCard';
import { FaMapMarkerAlt, FaPhone, FaStar, FaStore, FaArrowLeft } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ShopDetailPage = () => {
    const { id } = useParams();
    const [shop, setShop] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getShop(id)
            .then((res) => {
                setShop(res.data.shop);
                setItems(res.data.items || []);
            })
            .catch(() => toast.error('Shop not found'))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <div className="page-loader"><div className="spinner" /></div>;
    if (!shop) return <div className="container section text-center"><h3>Shop not found</h3><Link to="/shops" className="btn btn-primary mt-2">Back to Shops</Link></div>;

    return (
        <div className="container section">
            <Link to="/shops" className="back-btn mb-2" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>
                <FaArrowLeft size={12} /> Back to Shops
            </Link>

            <div className="card card-body mb-3">
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                    <div style={{ width: 120, height: 120, background: 'var(--primary-light)', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                        {shop.shopImage ? <img src={shop.shopImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} /> : '🏪'}
                    </div>
                    <div style={{ flex: 1 }}>
                        <div className="flex-between">
                            <h1 style={{ marginBottom: 4 }}>{shop.shop_name}</h1>
                            {shop.rating > 0 && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fef3c7', padding: '4px 10px', borderRadius: 20, color: '#92400e', fontWeight: 600, fontSize: '0.9rem' }}>
                                    <FaStar size={12} /> {Number(shop.rating).toFixed(1)} ({shop.totalReviews})
                                </div>
                            )}
                        </div>
                        <p className="text-muted mb-2">{shop.description || 'Welcome to our shop! Browse our collection of rental outfits.'}</p>
                        <div className="flex-gap" style={{ flexWrap: 'wrap', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                            <div className="flex-gap"><FaMapMarkerAlt size={13} /> {shop.address}, {shop.city} - {shop.pincode}</div>
                            {shop.phone && <div className="flex-gap"><FaPhone size={13} /> {shop.phone}</div>}
                            <div className="flex-gap"><FaStore size={13} /> Owned by {shop.owner_id?.name}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="section-header">
                <h2>Available Outfits</h2>
                <p className="text-muted">{items.length} items found in this shop</p>
            </div>

            {items.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">👗</div>
                    <h3>No items listed yet</h3>
                    <p>This shop hasn't added any outfits to their inventory yet.</p>
                </div>
            ) : (
                <div className="items-grid">
                    {items.map((item) => (
                        <ItemCard key={item._id} item={item} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ShopDetailPage;
