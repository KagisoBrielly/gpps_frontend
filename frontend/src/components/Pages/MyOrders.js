import React, { useState, useEffect } from 'react';
import { 
    Box, Typography, Paper, Table, TableBody, 
    TableCell, TableContainer, TableHead, TableRow, 
    Chip, CircularProgress, Container, Collapse, 
    IconButton, Pagination 
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { orderApi } from '../services/orderApi';
import ResponsiveAppBar from '../common/AppBar';

const BackgroundImg = require('../images/bgWhite.jpg');

const Row = ({ order }) => {
    const [open, setOpen] = useState(false);
    const [orderDetails, setOrderDetails] = useState(null);
    const [loadingDetails, setLoadingDetails] = useState(false);

    const getStatusColor = (status) => {
        switch (status) {
            case 'COMPLETED': return 'success';
            case 'PAID': return 'primary';
            case 'PROCESSING': return 'info';
            case 'CANCELLED': return 'error';
            default: return 'warning'; // PENDING
        }
    };

    const fetchDetails = async () => {
        if (!orderDetails) {
            setLoadingDetails(true);
            try {
                const response = await orderApi.getOrderById(order.id);
                if (response.status === 'success') {
                    setOrderDetails(response.data);
                }
            } catch (err) {
                console.error("Failed to load order details");
            } finally {
                setLoadingDetails(false);
            }
        }
        setOpen(!open);
    };

    return (
        <React.Fragment>
            <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
                <TableCell>
                    <IconButton aria-label="expand row" size="small" onClick={fetchDetails}>
                        {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                </TableCell>
                <TableCell component="th" scope="row">
                    {new Date(order.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>{order.id.slice(0, 8)}...</TableCell>
                <TableCell align="right">{order.item_count}</TableCell>
                <TableCell align="right">${parseFloat(order.total_amount).toFixed(2)}</TableCell>
                <TableCell align="right">
                    <Chip label={order.status} color={getStatusColor(order.status)} size="small" />
                </TableCell>
            </TableRow>
            <TableRow>
                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 2 }}>
                            <Typography variant="h6" gutterBottom component="div">
                                Order Items
                            </Typography>
                            {loadingDetails ? (
                                <CircularProgress size={24} />
                            ) : orderDetails && orderDetails.orderItems?.length > 0 ? (
                                <Table size="small" aria-label="purchases">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Product</TableCell>
                                            <TableCell align="right">Quantity</TableCell>
                                            <TableCell align="right">Price</TableCell>
                                            <TableCell align="right">Subtotal</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {orderDetails.orderItems.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell>{item.product?.title || 'Unknown Product'}</TableCell>
                                                <TableCell align="right">{item.quantity}</TableCell>
                                                <TableCell align="right">${parseFloat(item.price).toFixed(2)}</TableCell>
                                                <TableCell align="right">
                                                    ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <Typography variant="body2" color="text.secondary">No items found.</Typography>
                            )}
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
        </React.Fragment>
    );
};

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            setLoading(true);
            try {
                const response = await orderApi.getMyOrders(page, 10);
                if (response.status === 'success') {
                    setOrders(response.data.data);
                    setTotalPages(response.data.pagination.totalPages || 1);
                }
            } catch (err) {
                setError('Failed to fetch orders. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [page]);

    return (
        <Box sx={{
            backgroundImage: `url(${BackgroundImg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column'
        }}>
            <ResponsiveAppBar />
            <Container maxWidth="lg" sx={{ mt: 10, mb: 4, flexGrow: 1 }}>
                <Paper elevation={3} sx={{ p: 4, borderRadius: 2, backgroundColor: 'rgba(255, 255, 255, 0.9)' }}>
                    <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main', mb: 4 }}>
                        My Orders
                    </Typography>

                    {error && (
                        <Typography color="error" sx={{ mb: 2 }}>{error}</Typography>
                    )}

                    {loading ? (
                        <Box display="flex" justifyContent="center" p={4}>
                            <CircularProgress />
                        </Box>
                    ) : orders.length === 0 ? (
                        <Typography variant="body1" color="text.secondary">
                            You haven't placed any orders yet.
                        </Typography>
                    ) : (
                        <>
                            <TableContainer component={Paper} variant="outlined">
                                <Table aria-label="collapsible table">
                                    <TableHead sx={{ backgroundColor: 'rgba(0,0,0,0.04)' }}>
                                        <TableRow>
                                            <TableCell />
                                            <TableCell>Date</TableCell>
                                            <TableCell>Order ID</TableCell>
                                            <TableCell align="right">Items</TableCell>
                                            <TableCell align="right">Total</TableCell>
                                            <TableCell align="right">Status</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {orders.map((order) => (
                                            <Row key={order.id} order={order} />
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
                                <Pagination 
                                    count={totalPages} 
                                    page={page} 
                                    onChange={(e, value) => setPage(value)} 
                                    color="primary" 
                                />
                            </Box>
                        </>
                    )}
                </Paper>
            </Container>
        </Box>
    );
};

export default MyOrders;
