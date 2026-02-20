import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRent, createReview } from '../utils/api';
import { FaStar, FaArrowLeft, FaPaperPlane } from 'react-icons/fa';
import toast from 'react-hot-toast';

const ReviewPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [form, setForm] = useState({
        rating_item: 5,
        rating_owner: 5,
        comment: '',
    });

    useEffect(() => {
        getRent(id)
            .then((res) => setBooking(res.data.rent))
            .catch(() => toast.error('Booking not found'))
            .finally(() => setLoading(false));
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await createReview({ rent_id: id, ...form });
            toast.success('Thank you for your review! ❤️');
            navigate('/my-bookings');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to submit review');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="page-loader"><div className="spinner" /></div>;
    if (!booking) return <div className="container section"><h3>Booking not found</h3></div>;

    return (
        <div className="container section">
            <div style={{ maxWidth: 600, margin: '0 auto' }}>
                <button onClick={() => navigate(-1)} className="back-btn mb-2" style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}>
                    <FaArrowLeft size={12} /> Back
                </button>

                <div className="card card-body">
                    <h1 style={{ marginBottom: 8, fontSize: '1.6rem' }}>Write a Review</h1>
                    <p className="text-muted mb-3">Share your experience with <strong>{booking.item_id?.title}</strong> and the owner <strong>{booking.owner_id?.name}</strong>.</p>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Outfit Rating</label>
                            <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => setForm({ ...form, rating_item: s })}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.8rem', color: s <= form.rating_item ? '#fbbf24' : '#e5e7eb' }}
                                    >
                                        <FaStar />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Owner Rating</label>
                            <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
                                {[1, 2, 3, 4, 5].map((s) => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => setForm({ ...form, rating_owner: s })}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.8rem', color: s <= form.rating_owner ? '#fbbf24' : '#e5e7eb' }}
                                    >
                                        <FaStar />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Your Comment</label>
                            <textarea
                                className="form-control"
                                rows="4"
                                placeholder="What did you like? How was the fit? How was the interaction with the owner?"
                                value={form.comment}
                                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                                required
                            />
                        </div>

                        <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={submitting}>
                            {submitting ? 'Submitting...' : <><FaPaperPlane size={14} style={{ marginRight: 8 }} /> Submit Review</>}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ReviewPage;
