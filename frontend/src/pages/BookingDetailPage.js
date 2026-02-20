import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getRent, updateRentStatus } from '../utils/api';
import { format } from 'date-fns';
import { FaCalendarAlt, FaTshirt, FaUser, FaMapMarkerAlt, FaShieldAlt, FaArrowLeft, FaCheck, FaTimes, FaPhone } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const statusColors = {
    pending: 'badge-warning',
    approved: 'badge-info',
    active: 'badge-success',
    completed: 'badge-gray',
    cancelled: 'badge-danger',
    rejected: 'badge-danger',
};

const BookingDetailPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getRent(id)
            .then((res) => setBooking(res.data.rent))
            .catch(() => toast.error('Booking not found'))
            .finally(() => setLoading(false));
    }, [id]);

    const handleAction = async (status) => {
        try {
            await updateRentStatus(id, status);
            setBooking({ ...booking, status });
            toast.success(`Booking ${status}`);
        } catch {
            toast.error('Failed to update status');
        }
    };

    if (loading) return <div className="page-loader"><div className="spinner" /></div>;
    if (!booking) return <div className="container section text-center"><h3>Booking not found</h3><Link to="/my-bookings" className="btn btn-primary mt-2">Back to My Bookings</Link></div>;

    const isOwner = user._id === booking.owner_id._id;
    const isRenter = user._id === booking.renter_id._id;

    return (
        <div className="container section">
            <Link to={isOwner ? "/dashboard" : "/my-bookings"} className="back-btn mb-2" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.9rem' }}>
                <FaArrowLeft size={12} /> Back to {isOwner ? "Dashboard" : "Bookings"}
            </Link>

            <div className="grid-2-1">
                <div>
                    <div className="card card-body mb-2">
                        <div className="flex-between mb-3">
                            <h1 style={{ fontSize: '1.5rem' }}>Booking Details</h1>
                            <span className={`badge ${statusColors[booking.status]}`}>
                                {booking.status.toUpperCase()}
                            </span>
                        </div>

                        <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
                            <div style={{ width: 80, height: 80, borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                                <img src={booking.item_id?.item_images?.[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div>
                                <h3 style={{ marginBottom: 4 }}>{booking.item_id?.title}</h3>
                                <Link to={`/items/${booking.item_id?._id}`} className="text-navy" style={{ fontSize: '0.85rem' }}>View Item Listing</Link>
                            </div>
                        </div>

                        <div className="divider" />

                        <div className="grid-2">
                            <div className="info-block">
                                <span className="info-label">Rental Period</span>
                                <div className="flex-gap mt-1"><FaCalendarAlt size={13} color="var(--primary)" /> {format(new Date(booking.start_date), 'dd MMM yyyy')} — {format(new Date(booking.end_date), 'dd MMM yyyy')}</div>
                            </div>
                            <div className="info-block">
                                <span className="info-label">Amount Paid</span>
                                <div className="flex-gap mt-1" style={{ fontSize: '1.1rem', fontWeight: 700 }}>₹{booking.total_amount}</div>
                                {booking.security_deposit > 0 && <small className="text-muted">+ ₹{booking.security_deposit} Security Deposit</small>}
                            </div>
                        </div>

                        {booking.notes && (
                            <div className="mt-2">
                                <span className="info-label">Renter's Notes</span>
                                <p className="text-muted mt-1" style={{ fontStyle: 'italic' }}>"{booking.notes}"</p>
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="card card-body">
                        <h3 style={{ marginBottom: 16 }}>Actions</h3>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                            {isOwner && booking.status === 'pending' && (
                                <>
                                    <button className="btn btn-success" onClick={() => handleAction('approved')}><FaCheck /> Approve Booking</button>
                                    <button className="btn btn-danger" onClick={() => handleAction('rejected')}><FaTimes /> Reject Booking</button>
                                </>
                            )}
                            {isOwner && booking.status === 'approved' && (
                                <button className="btn btn-primary" onClick={() => handleAction('completed')}><FaCheck /> Mark as Completed</button>
                            )}
                            {isRenter && booking.status === 'pending' && (
                                <button className="btn btn-danger" onClick={() => handleAction('cancelled')}>Cancel Booking Request</button>
                            )}
                            {booking.status === 'completed' && isRenter && (
                                <Link to={`/review/${id}`} className="btn btn-primary">Write a Review</Link>
                            )}
                        </div>
                    </div>
                </div>

                <div>
                    <div className="card card-body mb-2">
                        <h3 style={{ marginBottom: 16, fontSize: '1.1rem' }}>{isOwner ? 'Renter Info' : 'Owner Info'}</h3>
                        <div className="flex-gap mb-2">
                            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 700 }}>
                                {(isOwner ? booking.renter_id.name : booking.owner_id.name)[0]}
                            </div>
                            <div>
                                <strong>{isOwner ? booking.renter_id.name : booking.owner_id.name}</strong>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{isOwner ? 'Customer' : 'Seller'}</p>
                            </div>
                        </div>
                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                            <div className="flex-gap mb-1"><FaUser size={12} /> {isOwner ? booking.renter_id.email : booking.owner_id.email}</div>
                            <div className="flex-gap mb-1"><FaPhone size={12} /> {isOwner ? booking.renter_id.phone_no : booking.owner_id.phone_no}</div>
                            {booking.renter_id.city && <div className="flex-gap"><FaMapMarkerAlt size={12} /> {booking.renter_id.city}</div>}
                        </div>
                    </div>

                    <div className="card card-body">
                        <h3 style={{ marginBottom: 16, fontSize: '1.1rem' }}>Support</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 12 }}>Need help with this booking? Contact our support team or the owner directly.</p>
                        <button className="btn btn-outline btn-full btn-sm">Contact Support</button>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default BookingDetailPage;
