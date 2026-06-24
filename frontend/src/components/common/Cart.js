import React, { useState } from 'react';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Divider from '@mui/material/Divider';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import LockIcon from '@mui/icons-material/Lock';
import ReplayIcon from '@mui/icons-material/Replay';
import { styled } from '@mui/material/styles';
import { useCart } from '../LocalCartContext';
import { useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { cartApi } from '../services/cartApi';

const BackgroundImg = require('../images/bgWhite.jpg');

const CartItemCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(2),
    background: '#1a1918',
    color: '#f0e8dc',
    borderRadius: 14,
    border: '1px solid #332f2b',
    marginBottom: theme.spacing(2),
    transition: 'transform 0.2s',
    '&:hover': {
        transform: 'translateY(-2px)',
        border: '1px solid #dba92b'
    }
}));

const CustomerCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(3),
    background: '#1a1918',
    color: '#f0e8dc',
    borderRadius: 14,
    border: '1px solid #332f2b',
    marginTop: theme.spacing(2),
}));

const SummaryCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(3),
    background: '#1a1918',
    color: '#f0e8dc',
    borderRadius: 14,
    border: '1px solid #332f2b',
    position: 'sticky',
    top: 20,
}));

function Cart() {
    const { cartItems, removeFromCart, updateQuantity, clearCart, loading } = useCart();
    const [updatingId, setUpdatingId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const navigate = useNavigate();

    // Customer Details Form State
    const [customerDetails, setCustomerDetails] = useState({
        fullName: '',
        email: '',
        phone: '',
        paymentMethod: '',
        deliveryAddress: '',
        orderNotes: ''
    });

    const [formErrors, setFormErrors] = useState({});

    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
    const taxRate = 0.12;
    const tax = subtotal * taxRate;
    const shipping = subtotal > 75 ? 0 : 5.99;
    const total = subtotal + tax + shipping;

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setCustomerDetails(prev => ({ ...prev, [name]: value }));
        if (formErrors[name]) {
            setFormErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateCustomerForm = () => {
        const errors = {};
        if (!customerDetails.fullName.trim()) errors.fullName = 'Full name is required';
        if (!customerDetails.email.trim()) {
            errors.email = 'Email address is required';
        } else if (!/\S+@\S+\.\S+/.test(customerDetails.email)) {
            errors.email = 'Email address is invalid';
        }
        if (!customerDetails.phone.trim()) errors.phone = 'Phone number is required';
        if (!customerDetails.deliveryAddress.trim()) errors.deliveryAddress = 'Delivery address is required';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handlePlaceOrder = async () => {
        if (!validateCustomerForm()) return;
        setIsSubmitting(true);
        setSubmitError('');

        try {
            const token = localStorage.getItem('token');
            if (token) {
                const response = await cartApi.checkout();
                if (response.status === 'success') {
                    alert('Order placed successfully! Check console for data.');
                    clearCart();
                    navigate('/');
                } else {
                    setSubmitError(response.message || 'Failed to place order.');
                }
            } else {
                const orderData = {
                    customer: customerDetails,
                    items: cartItems.map(item => ({
                        id: item.id,
                        title: item.title,
                        price: item.price,
                        quantity: item.quantity || 1
                    })),
                    summary: { subtotal: subtotal.toFixed(2), tax: tax.toFixed(2), shipping: shipping.toFixed(2), total: total.toFixed(2) },
                    orderDate: new Date().toISOString()
                };

                console.log('Order Data:', orderData);
                alert('Order placed successfully! Check console for data.');
                clearCart();
                navigate('/');
            }
        } catch (error) {
            setSubmitError('Failed to place order. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdateQuantity = async (item, newQuantity) => {
        if (newQuantity < 1) return;
        setUpdatingId(item.id);
        await updateQuantity(item.id, newQuantity);
        setUpdatingId(null);
    };

    const handleRemoveItem = async (itemId) => {
        if (window.confirm('Remove item from cart?')) {
            await removeFromCart(itemId);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', bgcolor: '#222020' }}>
                <CircularProgress sx={{ color: '#d4a04a' }} />
            </Box>
        );
    }

    if (cartItems.length === 0) {
        return (
            <Box
                sx={{
                    minHeight: '100vh',
                    bgcolor: '#222020',
                    display: 'flex',
                    flexDirection: 'column',
                    backgroundImage: `url(${BackgroundImg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}>
                <Box sx={{ bgcolor: '#95c4ea', px: 3, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
                        <Typography variant="h5" sx={{ color: '#033462', fontWeight: 'bold', fontFamily: "'Playfair Display', serif" }}>BOOK</Typography>
                        <Typography variant="h5" sx={{ color: '#ffffff', fontWeight: 'bold', fontFamily: "'Playfair Display', serif" }}>STORE</Typography>
                    </Box>
                    <Button onClick={() => navigate('/')} startIcon={<ArrowBackIcon />} sx={{ color: '#000', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '20px', textTransform: 'none' }}>
                        GO BACK
                    </Button>
                </Box>
                <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <Box sx={{ textAlign: 'center' }}>
                        <ShoppingCartIcon sx={{ fontSize: 80, color: '#9a9088', mb: 2 }} />
                        <Typography variant="h5" sx={{ color: '#353431', mb: 2 }}>Your cart is empty</Typography>
                        <Button variant="contained" onClick={() => navigate('/')} sx={{ background: '#d4a04a', color: '#111', borderRadius: 3, textTransform: 'none', px: 4, py: 1 }}>
                            Continue Shopping
                        </Button>
                    </Box>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: '#222020' }}>
            {/* Header */}
            <Box sx={{ bgcolor: '#95c4ea', px: 3, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
                    <Typography variant="h5" sx={{ color: '#033462', fontWeight: 'bold', fontFamily: "'Playfair Display', serif" }}>BOOK</Typography>
                    <Typography variant="h5" sx={{ color: '#ffffff', fontWeight: 'bold', fontFamily: "'Playfair Display', serif" }}>STORE</Typography>
                </Box>
                <Button onClick={() => navigate('/')} startIcon={<ArrowBackIcon />} sx={{ color: '#000', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: '20px', textTransform: 'none' }}>
                    GO BACK
                </Button>
            </Box>

            {/* Main Content */}
            <Box
                sx={{
                    //maxWidth: '1400px',
                    mx: 'auto',
                    p: 2,
                    backgroundImage: `url(${BackgroundImg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}>
                <Typography variant="h4" sx={{ color: '#121211', fontWeight: 700, fontFamily: "'Playfair Display', serif", mb: 1 }}>
                    Shopping Cart & Checkout
                </Typography>
                <Typography variant="h6" sx={{ color: '#5a5650', mb: 2, fontWeight: 600 }}>
                    Cart Items ({cartItems.length})
                </Typography>

                <Grid container spacing={3} justifyContent="center">
                    <Grid item xs={12} lg={7}>
                        <Box sx={{ mb: 3 }}>
                            {cartItems.map((item) => (
                                <CartItemCard key={item.id}>
                                    <Grid container spacing={2} alignItems="center">
                                        {/* Book Info */}
                                        <Grid item xs={6} sm={5}>
                                            <Typography variant="h6" sx={{ fontWeight: 600, color: '#f0e8dc', fontSize: '1rem', mb: 0.5 }}>
                                                {item.title}
                                            </Typography>
                                            <Typography variant="body2" sx={{ color: '#9a9088', fontSize: '0.75rem', mb: 0.5 }}>
                                                ISBN: {item.isbn || '978-0441172719'}
                                            </Typography>
                                            <Typography variant="caption" sx={{ color: '#d4a04a' }}>
                                                {item.genre || 'Science Fiction'}
                                            </Typography>
                                        </Grid>

                                        {/* Quantity Controls */}
                                        <Grid item xs={3} sm={2}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, backgroundColor: '#111010', borderRadius: 2, padding: '4px', width: 'fit-content' }}>
                                                <IconButton size="small" onClick={() => handleUpdateQuantity(item, (item.quantity || 1) - 1)} sx={{ color: '#d4a04a' }}>
                                                    <RemoveIcon fontSize="small" />
                                                </IconButton>
                                                <Typography sx={{ minWidth: 30, textAlign: 'center' }}>
                                                    {updatingId === item.id ? <CircularProgress size={20} /> : (item.quantity || 1)}
                                                </Typography>
                                                <IconButton size="small" onClick={() => handleUpdateQuantity(item, (item.quantity || 1) + 1)} sx={{ color: '#d4a04a' }}>
                                                    <AddIcon fontSize="small" />
                                                </IconButton>
                                            </Box>
                                        </Grid>

                                        {/* Price & Remove */}
                                        <Grid item xs={3} sm={2}>
                                            <Typography variant="h6" sx={{ fontWeight: 600, color: '#d4a04a', fontSize: '1rem' }}>
                                                P {((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                                            </Typography>
                                            <Typography variant="caption" sx={{ color: '#9a9088' }}>
                                                P {(item.price || 0).toFixed(2)} each
                                            </Typography>
                                        </Grid>

                                        <Grid item xs={1}>
                                            <IconButton onClick={() => handleRemoveItem(item.id)} sx={{ color: '#c94f4f' }}>
                                                <DeleteIcon />
                                            </IconButton>
                                        </Grid>
                                    </Grid>
                                </CartItemCard>
                            ))}
                        </Box>

                        {/* Customer Details Form */}
                        <CustomerCard>
                            <Typography variant="h6" sx={{ color: '#d4a04a', mb: 1, fontWeight: 600 }}>
                                Shipping Information
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#9a9088', mb: 2 }}>
                                Where should we deliver your books?
                            </Typography>

                            {submitError && <Alert severity="error" sx={{ mb: 2 }}>{submitError}</Alert>}

                            <Grid item>
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="body2" sx={{ color: '#d4a04a', mb: 0.5, fontWeight: 500, textAlign: 'left' }}>Full Name</Typography>
                                    <TextField
                                        fullWidth
                                        name="fullName"
                                        placeholder="Enter your full name"
                                        value={customerDetails.fullName}
                                        onChange={handleInputChange}
                                        error={!!formErrors.fullName}
                                        helperText={formErrors.fullName}
                                        size="small"
                                        sx={{ '& .MuiOutlinedInput-root': { color: '#f0e8dc', backgroundColor: '#111010', '& fieldset': { borderColor: '#332f2b' } } }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="body2" sx={{ color: '#d4a04a', mb: 0.5, fontWeight: 500, textAlign: 'left' }}>Email Address</Typography>
                                    <TextField
                                        fullWidth
                                        name="email"
                                        type="email"
                                        placeholder="Enter your email address"
                                        value={customerDetails.email}
                                        onChange={handleInputChange}
                                        error={!!formErrors.email}
                                        helperText={formErrors.email}
                                        size="small"
                                        sx={{ '& .MuiOutlinedInput-root': { color: '#f0e8dc', backgroundColor: '#111010', '& fieldset': { borderColor: '#332f2b' } } }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="body2" sx={{ color: '#d4a04a', mb: 0.5, fontWeight: 500, textAlign: 'left' }}>Phone Number</Typography>
                                    <TextField
                                        fullWidth
                                        name="phone"
                                        placeholder="+267 71234567"
                                        value={customerDetails.phone}
                                        onChange={handleInputChange}
                                        error={!!formErrors.phone}
                                        helperText={formErrors.phone}
                                        size="small"
                                        sx={{ '& .MuiOutlinedInput-root': { color: '#f0e8dc', backgroundColor: '#111010', '& fieldset': { borderColor: '#332f2b' } } }}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="body2" sx={{ color: '#d4a04a', mb: 0.5, fontWeight: 500, textAlign: 'left' }}>Payment Method</Typography>
                                    <TextField
                                        select
                                        fullWidth
                                        name="paymentMethod"
                                        value={customerDetails.paymentMethod}
                                        onChange={handleInputChange}
                                        size="small"
                                        SelectProps={{ native: true }}
                                        sx={{ '& .MuiOutlinedInput-root': { color: '#f0e8dc', backgroundColor: '#111010', '& fieldset': { borderColor: '#332f2b' } } }}
                                    >
                                        <option value="Credit / Debit Card">💳 Credit / Debit Card</option>
                                        <option value="Orange Money">📱 Orange Money</option>
                                        <option value="Mascom">📱 Mascom</option>
                                        <option value="Cash on Delivery">💰 Cash on Delivery</option>
                                    </TextField>
                                </Grid>
                                <Grid item xs={12}>
                                    <Typography variant="body2" sx={{ color: '#d4a04a', mb: 0.5, fontWeight: 500, textAlign: 'left' }}>Delivery Address</Typography>
                                    <TextField
                                        fullWidth
                                        name="deliveryAddress"
                                        multiline
                                        rows={2}
                                        placeholder="Street address, city, postal code, country"
                                        value={customerDetails.deliveryAddress}
                                        onChange={handleInputChange}
                                        error={!!formErrors.deliveryAddress}
                                        helperText={formErrors.deliveryAddress}
                                        sx={{ '& .MuiOutlinedInput-root': { color: '#f0e8dc', backgroundColor: '#111010', '& fieldset': { borderColor: '#332f2b' } } }}
                                    />
                                </Grid>
                            </Grid>
                        </CustomerCard>
                    </Grid>

                    {/* Right Column - Order Summary */}
                    <Grid item xs={12} lg={5}>
                        <SummaryCard>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, color: '#d4a04a' }}>
                                Order Summary
                            </Typography>

                            <Typography variant="body2" sx={{ color: '#9a9088', mb: 2 }}>
                                Price breakdown
                            </Typography>

                            {/* Cart Items Summary */}
                            <Box sx={{ mb: 2 }}>
                                {cartItems.map((item) => (
                                    <Box key={item.id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                                        <Typography variant="body2" sx={{ color: '#f0e8dc' }}>
                                            {item.title} x{item.quantity || 1}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#d4a04a' }}>
                                            P {((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>

                            <Divider sx={{ backgroundColor: '#332f2b', my: 2 }} />

                            {/* Totals */}
                            <Box sx={{ mb: 2 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                                    <Typography variant="body2" sx={{ color: '#9a9088' }}>Subtotal</Typography>
                                    <Typography variant="body2" sx={{ color: '#f0e8dc' }}>P {subtotal.toFixed(2)}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                                    <Typography variant="body2" sx={{ color: '#9a9088' }}>VAT / Tax ({(taxRate * 100).toFixed(0)}%)</Typography>
                                    <Typography variant="body2" sx={{ color: '#f0e8dc' }}>P {tax.toFixed(2)}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                                    <Typography variant="body2" sx={{ color: '#9a9088' }}>Shipping</Typography>
                                    <Typography variant="body2" sx={{ color: shipping === 0 ? '#4caf50' : '#f0e8dc' }}>
                                        {shipping === 0 ? 'Free' : `P ${shipping.toFixed(2)}`}
                                    </Typography>
                                </Box>
                            </Box>

                            <Divider sx={{ backgroundColor: '#332f2b', my: 2 }} />

                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#f0e8dc' }}>Grand Total</Typography>
                                <Typography variant="h6" sx={{ fontWeight: 700, color: '#d4a04a', fontSize: '1.5rem' }}>
                                    P {total.toFixed(2)}
                                </Typography>
                            </Box>

                            {/* Confirm Payment Button */}
                            <Button
                                variant="contained"
                                fullWidth
                                onClick={handlePlaceOrder}
                                disabled={isSubmitting}
                                sx={{
                                    background: '#d4a04a',
                                    color: '#111',
                                    py: 1.5,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontWeight: 700,
                                    fontSize: '1rem',
                                    mb: 2,
                                    '&:hover': { background: '#c4903a' }
                                }}
                            >
                                {isSubmitting ? <CircularProgress size={24} sx={{ color: '#111' }} /> : 'Proceed to pay'}
                            </Button>

                            {/* Trust Badges */}
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid item xs={4} sx={{ textAlign: 'center' }}>
                                    <LockIcon sx={{ color: '#9a9088', fontSize: 20, mb: 0.5 }} />
                                    <Typography variant="caption" sx={{ color: '#9a9088', display: 'block' }}>
                                        Secure Checkout
                                    </Typography>
                                </Grid>
                                <Grid item xs={4} sx={{ textAlign: 'center' }}>
                                    <ReplayIcon sx={{ color: '#9a9088', fontSize: 20, mb: 0.5 }} />
                                    <Typography variant="caption" sx={{ color: '#9a9088', display: 'block' }}>
                                        30-Day Returns
                                    </Typography>
                                </Grid>
                                <Grid item xs={4} sx={{ textAlign: 'center' }}>
                                    <LocalShippingIcon sx={{ color: shipping === 0 ? '#4caf50' : '#9a9088', fontSize: 20, mb: 0.5 }} />
                                    <Typography variant="caption" sx={{ color: '#9a9088', display: 'block' }}>
                                        Sprint Couriers
                                    </Typography>
                                </Grid>
                            </Grid>
                        </SummaryCard>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, pt: 1 }}>
                            <Button onClick={() => navigate('/')} sx={{ color: '#161615', textTransform: 'none' }}>
                                ← Continue Shopping
                            </Button>
                            <Button onClick={clearCart} sx={{ color: '#eb0f0f', textTransform: 'none' }}>
                                Clear Cart
                            </Button>
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        </Box>
    );
}

export default Cart;