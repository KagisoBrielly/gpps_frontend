import React, { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import { BarChart } from '@mui/x-charts/BarChart';
import { axisClasses } from '@mui/x-charts';
import { pieClasses, PieChart } from '@mui/x-charts/PieChart';
import { rainbowSurgePalette } from '@mui/x-charts/colorPalettes';
import { useTheme } from '@mui/material/styles';
import FullScreenModal from '../common/Modal';
import AddBookForm from '../forms/AddBookForm';
import BookInventoryTable from '../Tables/BookInventoryTable';
import OrdersTable from '../Tables/OrdersTable';
import { useNavigate } from "react-router-dom";
import { inventoryApi } from '../services/inventoryApi';
import { useToast } from '../../components/ToastProvider';

const StatCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(2),
    background: '#1a1918',
    color: '#f0e8dc',
    borderRadius: 14,
    border: '1px solid #332f2b',
    transition: 'transform 0.2s',
    '&:hover': {
        transform: 'translateY(-4px)',
        border: '1px solid #dba92b'
    }
}));

const ChartCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(2),
    background: '#1a1918',
    color: '#f0e8dc',
    borderRadius: 14,
    border: '1px solid #332f2b',
    height: '100%',
    transition: 'transform 0.2s',
    '&:hover': {
        transform: 'translateY(-4px)',
        border: '1px solid #dba92b'
    }
}));

const Sidebar = styled(Box)(({ theme }) => ({
    width: 240,
    height: '100vh',
    position: 'fixed',
    left: 0,
    top: 0,
    background: '#111010',
    borderRight: '1px solid #332f2b',
    padding: '24px 16px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    zIndex: 100,
    [theme.breakpoints.down('md')]: {
        transform: 'translateX(-100%)',
        transition: 'transform 0.3s ease',
        '&.mobile-open': {
            transform: 'translateX(0)',
        }
    }
}));

const NavSection = styled(Box)({
    display: 'flex',
    flexDirection: 'column',
    gap: 6
});

const MainContent = styled(Box)(({ theme }) => ({
    flexGrow: 1,
    marginLeft: 260,
    background: '#111010',
    color: '#f0e8dc',
    padding: '32px 32px',
    width: 'calc(100% - 260px)',
    [theme.breakpoints.down('lg')]: {
        marginLeft: 260,
        width: 'calc(100% - 260px)',
        padding: '28px 24px',
    },
    [theme.breakpoints.down('md')]: {
        marginLeft: 0,
        width: '100%',
        padding: '20px 16px',
    },
    [theme.breakpoints.down('sm')]: {
        padding: '16px 12px',
    }
}));

function Dashboard() {
    const theme = useTheme();
    const palette = rainbowSurgePalette(theme.palette.mode);
    const [section, setSection] = useState('dashboard');
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState(null);
    const { showToast } = useToast();

    // Inventory state
    const [inventoryData, setInventoryData] = useState([]);
    const [inventoryLoading, setInventoryLoading] = useState(false);
    const [inventoryTotal, setInventoryTotal] = useState(0);
    const [inventoryPagination, setInventoryPagination] = useState({ page: 0, pageSize: 10 });

    // Orders state
    const [ordersData, setOrdersData] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [ordersTotal, setOrdersTotal] = useState(0);
    const [ordersPagination, setOrdersPagination] = useState({ page: 0, pageSize: 10 });

    // Get user from localStorage
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    const fetchInventory = async () => {
        setInventoryLoading(true);
        try {
            const res = await inventoryApi.getInventory({
                page: inventoryPagination.page + 1,
                limit: inventoryPagination.pageSize
            });
            if (res.status === 'success') {
                setInventoryData(res.data.data);
                setInventoryTotal(res.data.pagination.total);
            } else {
                showToast(res.message || 'Failed to load inventory', 'error');
            }
        } catch (error) {
            console.error("Error fetching inventory:", error);
            showToast('An error occurred loading inventory', 'error');
        } finally {
            setInventoryLoading(false);
        }
    };

    useEffect(() => {
        if (section === 'inventory') {
            fetchInventory();
        }
    }, [section, inventoryPagination]);

    const fetchOrders = async () => {
        setOrdersLoading(true);
        try {
            const res = await inventoryApi.getOrders({
                page: ordersPagination.page + 1,
                limit: ordersPagination.pageSize
            });
            if (res.status === 'success') {
                setOrdersData(res.data.data);
                setOrdersTotal(res.data.pagination.total);
            } else {
                showToast(res.message || 'Failed to load orders', 'error');
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
            showToast('An error occurred loading orders', 'error');
        } finally {
            setOrdersLoading(false);
        }
    };

    useEffect(() => {
        if (section === 'orders') {
            fetchOrders();
        }
    }, [section, ordersPagination]);

    useEffect(() => {
        const loadUserData = () => {
            try {
                //test purporses, remove later
                const userData = localStorage.getItem('user');
                const token = localStorage.getItem('token');
                console.log('UserData from localStorage:', userData);
                console.log('Token exists:', !!token);

            } catch (error) {
                console.error('Error loading user data:', error);
                navigate('/login', { replace: true });
            } finally {
                setLoading(false);
            }
        };

        loadUserData();
    }, [navigate]);

    const handleSignOut = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
    };

    //This is a stock availability data, Remove once DB populated
    const data1 = [
        { label: 'Group A', value: 400 },
        { label: 'Group B', value: 300 },
        { label: 'Group C', value: 300 },
        { label: 'Group D', value: 200 },
    ];

    const data2 = [
        { label: 'Statute Laws', value: 100, color: palette[0] },
        { label: 'Reports', value: 300, color: palette[0] },
        { label: 'Labour Acts', value: 100, color: palette[1] },
        { label: 'Education Act', value: 80, color: palette[1] },
        { label: 'Data Protection Act', value: 40, color: palette[1] },
        { label: 'B4', value: 30, color: palette[1] },
        { label: 'B5', value: 50, color: palette[1] },
        { label: 'C1', value: 100, color: palette[2] },
        { label: 'C2', value: 200, color: palette[2] },
        { label: 'D1', value: 150, color: palette[3] },
        { label: 'D2', value: 50, color: palette[3] },
    ];

    const settings = {
        series: [
            {
                innerRadius: 0,
                outerRadius: 80,
                data: data1,
                highlightScope: { fade: 'global', highlight: 'item' },
            },
            {
                id: 'outer',
                innerRadius: 100,
                outerRadius: 120,
                data: data2,
                highlightScope: { fade: 'global', highlight: 'item' },
            },
        ],
        height: 300,
        hideLegend: true,
    };


    // Function to open modal
    const handleOpenModal = (title, content) => {
        setModalTitle(title);
        setModalContent(content);
        setModalOpen(true);
    };

    // Function to close modal
    const handleCloseModal = () => {
        setModalOpen(false);
        setModalTitle('');
        setModalContent(null);
    };

    const recentOrders = [
        { id: 'ODR-1', customer: 'Kagiso Mokgadi', book: 'Constitution Of Botswana', total: 'P40.00', status: 'Delivered' },
        { id: 'ODR-2', customer: 'Kagiso Mokgadi', book: 'Constitution Of Botswana', total: 'P30.00', status: 'Delivered' },
        { id: 'ODR-3', customer: 'Kagiso Mokgadi', book: 'Constitution Of Botswana', total: 'P20.00', status: 'Pending' },
        { id: 'ODR-4', customer: 'Kagiso Mokgadi', book: 'Constitution Of Botswana', total: 'P60.00', status: 'Delivered' },
        { id: 'ODR-5', customer: 'Kagiso Mokgadi', book: 'Constitution Of Botswana', total: 'P20.00', status: 'Shipped' },
        { id: 'ODR-6', customer: 'Kagiso Mokgadi', book: 'Constitution Of Botswana', total: 'P40.00', status: 'Delivered' },
        { id: 'ODR-7', customer: 'Kagiso Mokgadi', book: 'Constitution Of Botswana', total: 'P40.00', status: 'Pending' },
        { id: 'ODR-8', customer: 'Kagiso Mokgadi', book: 'Constitution Of Botswana', total: 'P40.00', status: 'Delivered' }
    ];

    const monthlyRevenue = [
        { month: 'JAN', revenue: 4200, copies: 1800 },
        { month: 'FEB', revenue: 3800, copies: 1500 },
        { month: 'MAR', revenue: 4500, copies: 2000 },
        { month: 'APR', revenue: 5100, copies: 2300 },
        { month: 'MAY', revenue: 4900, copies: 2100 },
        { month: 'JUN', revenue: 5500, copies: 2500 },
        { month: 'JUL', revenue: 4200, copies: 1800 },
        { month: 'AUG', revenue: 4500, copies: 2000 },
        { month: 'SEP', revenue: 4900, copies: 2100 },
        { month: 'OCT', revenue: 5500, copies: 2500 },
        { month: 'NOV', revenue: 4200, copies: 1800 },
        { month: 'DEC', revenue: 4500, copies: 2000 },
    ];

    const bestSellers = [
        'Constitution of Botswana',
        'Trade Act of 2016',
        'Data Protection Act 2025',
        'Employment Revised Act 2056',
        'Employment Revised Act 2056'
    ];

    const getStatusColor = (status) => {
        switch (status) {
            case 'Delivered': return '#4caf50';
            case 'Pending': return '#ff9800';
            case 'Shipped': return '#2196f3';
            default: return '#9e9e9e';
        }
    };

    //Function for Add Book button
    const handleAddBook = () => {
        handleOpenModal('Add New Book To Inventory', (
            <AddBookForm
                onClose={handleCloseModal}
                onSave={() => {
                    handleCloseModal();
                    if (section === 'inventory') fetchInventory();
                }}
            />
        ));
    };

    // Edit book
    const handleEditBook = (book) => {
        console.log('Edit book:', book);
        // Open edit modal with book data
    };

    // Delete book
    const handleDeleteBook = async (bookId) => {
        if (window.confirm('Are you sure you want to delete this book?')) {
            try {
                const res = await inventoryApi.deleteProduct(bookId);
                if (res.status === 'success') {
                    showToast('Book deleted successfully', 'success');
                    if (section === 'inventory') fetchInventory();
                } else {
                    showToast(res.message || 'Failed to delete book', 'error');
                }
            } catch (error) {
                console.error("Delete error:", error);
                showToast('An error occurred during deletion', 'error');
            }
        }
    };

    // View book details
    const handleViewBook = (book) => {
        console.log('View book:', book);
        // Open view modal with book details
    };

    const handleOrderStatusChange = async (orderId, newStatus) => {
        try {
            const res = await inventoryApi.updateOrderStatus(orderId, newStatus);
            if (res.status === 'success') {
                showToast('Order status updated', 'success');
                if (section === 'orders') fetchOrders();
            } else {
                showToast(res.message || 'Failed to update order status', 'error');
            }
        } catch (error) {
            console.error("Status update error:", error);
            showToast('An error occurred updating status', 'error');
        }
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#111010' }}>

            <Sidebar>
                <Box >
                    <Grid sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        justifyContent: 'flex-start'
                    }}>
                        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.5 }}>
                            <Typography
                                variant="h6"
                                sx={{
                                    color: '#033462',
                                    fontWeight: 'bold',
                                    fontFamily: 'sans-serif',
                                    fontSize: { xs: '1.75rem', sm: '2rem', md: '2.25rem' }
                                }}
                            >
                                BOOK
                            </Typography>
                            <Typography
                                variant="h6"
                                sx={{
                                    color: '#87CEEB',
                                    fontWeight: 'bold',
                                    fontFamily: "sans-serif",
                                    fontSize: { xs: '1.75rem', sm: '2rem', md: '2.25rem' }
                                }}
                            >
                                STORE
                            </Typography>
                        </Box>
                        <Typography variant="caption" sx={{
                            color: 'rgb(107, 107, 107)',
                            mb: 2,
                            letterSpacing: '0.05em',
                            display: 'block'
                        }}>
                            MAIN
                        </Typography>
                    </Grid>
                    <Box>
                        <NavSection>
                            {['dashboard', 'inventory', 'orders'].map((item) => (
                                <Button
                                    key={item}
                                    fullWidth
                                    onClick={() => setSection(item)}
                                    sx={{
                                        justifyContent: 'flex-start',
                                        color: section === item ? '#d4a04a' : '#f0e8dc',
                                        background: section === item ? 'rgba(212,160,74,0.1)' : 'transparent',
                                        px: 2,
                                        py: 1,
                                        borderRadius: 2,
                                        textTransform: 'capitalize',
                                        fontSize: '0.9rem',
                                        '&:hover': {
                                            background: section === item ? 'rgba(212,160,74,0.15)' : 'rgba(255,255,255,0.05)',
                                        }
                                    }}
                                >
                                    {item.charAt(0).toUpperCase() + item.slice(1)}
                                </Button>
                            ))}
                        </NavSection>

                        <Grid sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            justifyContent: 'flex-start'
                        }}>
                            <Typography variant="caption" sx={{
                                color: '#6b6b6b',
                                mt: 3,
                                mb: 1.5,
                                display: 'block',
                                letterSpacing: '0.05em',
                                fontSize: '0.8rem',
                                fontWeight: 500
                            }}>
                                INSIGHTS
                            </Typography>
                        </Grid>

                        <NavSection>
                            {['analytics', 'alerts'].map((item) => (
                                <Button
                                    key={item}
                                    fullWidth
                                    onClick={() => setSection(item)}
                                    sx={{
                                        justifyContent: 'flex-start',
                                        color: section === item ? '#d4a04a' : '#f0e8dc',
                                        background: section === item ? 'rgba(212,160,74,0.1)' : 'transparent',
                                        px: 2,
                                        py: 1,
                                        borderRadius: 2,
                                        textTransform: 'capitalize',
                                        fontSize: '0.9rem',
                                        '&:hover': {
                                            background: section === item ? 'rgba(212,160,74,0.15)' : 'rgba(255,255,255,0.05)',
                                        }
                                    }}
                                >
                                    {item.charAt(0).toUpperCase() + item.slice(1)}
                                </Button>
                            ))}
                        </NavSection>

                        <Grid sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            justifyContent: 'flex-start'
                        }}>
                            <Typography variant="caption" sx={{
                                color: '#6b6b6b',
                                mt: 3,
                                mb: 1.5,
                                display: 'block',
                                letterSpacing: '0.05em',
                                fontSize: '0.8rem',
                                fontWeight: 500
                            }}>
                                SETTINGS
                            </Typography>
                        </Grid>

                        <NavSection>
                            {['settings'].map((item) => (
                                <Button
                                    key={item}
                                    fullWidth
                                    onClick={() => setSection(item)}
                                    sx={{
                                        justifyContent: 'flex-start',
                                        color: section === item ? '#d4a04a' : '#f0e8dc',
                                        background: section === item ? 'rgba(212,160,74,0.1)' : 'transparent',
                                        px: 2,
                                        py: 1,
                                        borderRadius: 2,
                                        textTransform: 'capitalize',
                                        fontSize: '0.9rem',
                                        '&:hover': {
                                            background: section === item ? 'rgba(212,160,74,0.15)' : 'rgba(255,255,255,0.05)',
                                        }
                                    }}
                                >
                                    {item.charAt(0).toUpperCase() + item.slice(1)}
                                </Button>
                            ))}
                        </NavSection>
                    </Box>
                </Box>

                <Box display="flex" alignItems="center" gap={2} sx={{ color: '#fff', mb: 4, pt: 2, borderTop: '1px solid #332f2b' }}>
                    <Avatar sx={{ bgcolor: '#d4a04a', color: '#eee8e8', width: 40, height: 40 }}>A</Avatar>
                    <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{user.first_name || user.username || 'User'}</Typography>
                        <Typography variant="caption" sx={{ color: '#9a9088' }}>
                            Store Manager
                        </Typography>
                    </Box>
                </Box>
            </Sidebar>

            <MainContent>
                {section === 'dashboard' && (
                    <Box sx={{ width: '100%', maxWidth: '1600px', mx: 'auto' }}>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: { xs: 'flex-start', sm: 'center' },
                                flexDirection: { xs: 'column', sm: 'row' },
                                gap: 2,
                                mb: 4
                            }}
                        >
                            <Box sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                width: { xs: '100%', sm: 'auto' }
                            }}>
                                <Typography
                                    variant="h4"
                                    fontWeight={700}
                                    sx={{
                                        color: '#f0e8dc',
                                        fontFamily: "'Playfair Display', serif",
                                        fontSize: { xs: '1.75rem', sm: '2rem', md: '2.25rem' }
                                    }}
                                >
                                    Dashboard
                                </Typography>

                                <Typography
                                    variant="body2"
                                    sx={{ color: '#9a9088', mt: 0.5 }}
                                >
                                    Welcome back, {user.first_name || user.username || 'User'}!. Here's your store overview.
                                </Typography>
                            </Box>

                            <Box
                                sx={{
                                    gap: 1.5,
                                    display: 'flex',
                                    flexDirection: { xs: 'column', sm: 'row' },
                                    width: { xs: '100%', sm: 'auto' },
                                    justifyContent: { xs: 'flex-start', sm: 'flex-end' }
                                }}
                            >
                                <Button
                                    variant="contained"
                                    sx={{
                                        background: '#d4a04a',
                                        color: '#111',
                                        px: { xs: 2, sm: 3 },
                                        py: 1,
                                        borderRadius: 3,
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        whiteSpace: 'nowrap',
                                        width: { xs: '100%', sm: 'auto' },
                                        '&:hover': { background: '#786b16', color: '#fff' }
                                    }}
                                    onClick={handleAddBook}
                                >
                                    + Add Book
                                </Button>
                                <Button
                                    variant="contained"
                                    sx={{
                                        background: '#d4a04a',
                                        color: '#111',
                                        px: { xs: 2, sm: 3 },
                                        py: 1,
                                        borderRadius: 3,
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        whiteSpace: 'nowrap',
                                        width: { xs: '100%', sm: 'auto' },
                                        '&:hover': { background: '#786b16', color: '#fff' }
                                    }}
                                >
                                    Reconcile
                                </Button>
                                <Button
                                    variant="contained"
                                    sx={{
                                        background: '#d4a04a',
                                        color: '#111',
                                        px: { xs: 2, sm: 3 },
                                        py: 1,
                                        borderRadius: 3,
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        whiteSpace: 'nowrap',
                                        width: { xs: '100%', sm: 'auto' },
                                        '&:hover': { background: '#786b16', color: '#fff' }
                                    }}
                                >
                                    Print Report
                                </Button>
                                <Button
                                    variant="contained"
                                    onClick={handleSignOut}
                                    sx={{
                                        background: '#807d79',
                                        color: '#111',
                                        px: { xs: 2, sm: 3 },
                                        py: 1,
                                        borderRadius: 3,
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        whiteSpace: 'nowrap',
                                        width: { xs: '100%', sm: 'auto' },
                                        '&:hover': { background: '#786b16', color: '#fff' }
                                    }}

                                >
                                    Log Out
                                </Button>
                            </Box>
                        </Box>

                        {/* Stats Cards - Row 1 */}
                        <Grid container spacing={2} sx={{ mb: 4 }}>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="body2" sx={{ color: '#9a9088', mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                                Total Revenue
                                            </Typography>
                                            <Typography fontWeight={400} sx={{ color: '#d4a04a', fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                                                P 8,467.98
                                            </Typography>
                                        </Box>
                                        <Box sx={{
                                            width: { xs: 15, sm: 10 },
                                            height: { xs: 15, sm: 10 },
                                            borderRadius: 2,
                                            background: 'rgba(212,160,74,0.1)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,

                                        }}>
                                            <Typography sx={{ fontSize: { xs: '1rem', sm: '1.2rem' } }}>💰</Typography>
                                        </Box>
                                    </Box>
                                    <Typography variant="caption" sx={{ color: '#4caf50', mt: 1, display: 'block' }}>
                                        ↑ 12.5% vs last month
                                    </Typography>
                                </StatCard>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="body2" sx={{ color: '#9a9088', mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                                Books Sold
                                            </Typography>
                                            <Typography sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                                                3,467
                                            </Typography>
                                        </Box>
                                        <Box sx={{
                                            width: { xs: 15, sm: 10 },
                                            height: { xs: 15, sm: 10 },
                                            borderRadius: 2,
                                            background: 'rgba(79,170,110,0.1)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            ml: 1
                                        }}>
                                            <Typography sx={{ fontSize: { xs: '1rem', sm: '1.2rem' } }}>📚</Typography>
                                        </Box>
                                    </Box>
                                    <Typography variant="caption" sx={{ color: '#4caf50', mt: 1, display: 'block' }}>
                                        ↑ 8.3% vs last month
                                    </Typography>
                                </StatCard>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="body2" sx={{ color: '#9a9088', mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                                Total Titles
                                            </Typography>
                                            <Typography sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                                                500
                                            </Typography>
                                        </Box>
                                        <Box sx={{
                                            width: { xs: 15, sm: 10 },
                                            height: { xs: 15, sm: 10 },
                                            borderRadius: 2,
                                            background: 'rgba(90,158,201,0.1)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            ml: 1
                                        }}>
                                            <Typography sx={{ fontSize: { xs: '1rem', sm: '1.2rem' } }}>📖</Typography>
                                        </Box>
                                    </Box>
                                    <Typography variant="caption" sx={{ color: '#9a9088', mt: 1, display: 'block' }}>
                                        Across all genres
                                    </Typography>
                                </StatCard>
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <StatCard>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="body2" sx={{ color: '#9a9088', mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em', fontSize: { xs: '0.7rem', sm: '0.75rem' } }}>
                                                Total Orders
                                            </Typography>
                                            <Typography sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' } }}>
                                                3,600
                                            </Typography>
                                        </Box>
                                        <Box sx={{
                                            width: { xs: 15, sm: 10 },
                                            height: { xs: 15, sm: 10 },
                                            borderRadius: 2,
                                            background: 'rgba(212,160,74,0.1)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            ml: 1
                                        }}>
                                            <Typography sx={{ fontSize: { xs: '1rem', sm: '1.2rem' } }}>🛒</Typography>
                                        </Box>
                                    </Box>
                                    <Typography variant="caption" sx={{ color: '#ff9800', mt: 1, display: 'block' }}>
                                        Needs attention
                                    </Typography>
                                </StatCard>
                            </Grid>
                        </Grid>

                        {/* Recent Orders & Monthly Revenue - Side by Side */}
                        <Grid container spacing={3} sx={{ mb: 4 }}>
                            <Grid item xs={12} lg={6} sx={{ mb: 4 }}>
                                <ChartCard sx={{ height: '100%' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                            Recent Orders
                                        </Typography>
                                        <Button
                                            size="small"
                                            sx={{ color: '#d4a04a', textTransform: 'none' }}
                                            onClick={() => setSection('orders')}
                                        >
                                            View All →
                                        </Button>
                                    </Box>

                                    <TableContainer sx={{ overflowX: 'auto' }}>
                                        <Table size="small" sx={{ minWidth: { xs: 500, sm: 600 } }}>
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell sx={{ color: '#9a9088', borderBottomColor: '#332f2b', fontWeight: 600 }}>ORDER ID</TableCell>
                                                    <TableCell sx={{ color: '#9a9088', borderBottomColor: '#332f2b', fontWeight: 600 }}>CUSTOMER</TableCell>
                                                    <TableCell sx={{ color: '#9a9088', borderBottomColor: '#332f2b', fontWeight: 600 }}>BOOK</TableCell>
                                                    <TableCell sx={{ color: '#9a9088', borderBottomColor: '#332f2b', fontWeight: 600 }}>TOTAL</TableCell>
                                                    <TableCell sx={{ color: '#9a9088', borderBottomColor: '#332f2b', fontWeight: 600 }}>STATUS</TableCell>
                                                </TableRow>
                                            </TableHead>

                                            <TableBody>
                                                {recentOrders.slice(0, 5).map((order) => (
                                                    <TableRow key={order.id}>
                                                        <TableCell sx={{ color: '#d4a04a', borderBottomColor: '#332f2b', fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>{order.id}</TableCell>
                                                        <TableCell sx={{ color: '#f0e8dc', borderBottomColor: '#332f2b', fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>{order.customer}</TableCell>
                                                        <TableCell sx={{ color: '#f0e8dc', borderBottomColor: '#332f2b', fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>{order.book}</TableCell>
                                                        <TableCell sx={{ color: '#f0e8dc', borderBottomColor: '#332f2b', fontSize: { xs: '0.7rem', sm: '0.875rem' } }}>{order.total}</TableCell>
                                                        <TableCell sx={{ borderBottomColor: '#332f2b' }}>
                                                            <Chip
                                                                label={order.status}
                                                                size="small"
                                                                sx={{
                                                                    backgroundColor: getStatusColor(order.status),
                                                                    color: '#fff',
                                                                    fontSize: { xs: '0.6rem', sm: '0.7rem' },
                                                                    height: { xs: 20, sm: 24 }
                                                                }}
                                                            />
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </ChartCard>
                            </Grid>

                            <Grid item xs={12} lg={6} sx={{ mb: 4 }}>
                                <ChartCard sx={{ height: '100%' }}>
                                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                                        Monthly Revenue
                                    </Typography>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                                        <BarChart

                                            dataset={monthlyRevenue}
                                            xAxis={[
                                                {
                                                    scaleType: 'band',
                                                    dataKey: 'month',
                                                    categoryGapRatio: 0.3,
                                                    barGapRatio: 0.1,
                                                    tickLabelStyle: {
                                                        fill: '#9a9088',
                                                        fontSize: 11,
                                                    },
                                                },
                                            ]}
                                            yAxis={[
                                                {
                                                    label: 'Amount (Pula)',
                                                    labelStyle: {
                                                        fill: '#9a9088',
                                                        fontSize: 11,
                                                    },
                                                    tickLabelStyle: {
                                                        fill: '#9a9088',
                                                        fontSize: 11,
                                                    },
                                                },
                                            ]}
                                            series={[
                                                {
                                                    dataKey: 'revenue',
                                                    label: 'Revenue (P)',
                                                    color: '#d4a04a',
                                                    valueFormatter: (value) => `P${value?.toLocaleString()}`,
                                                },
                                                {
                                                    dataKey: 'copies',
                                                    label: 'Copies Sold',
                                                    color: '#5e7f9f',
                                                    valueFormatter: (value) => `${value?.toLocaleString()} copies`,
                                                },
                                            ]}
                                            height={200}
                                            width={500}
                                            slotProps={{
                                                legend: {
                                                    labelStyle: {
                                                        fill: '#ffffff',
                                                        fontSize: 12,
                                                        color: '#ffffff'
                                                    },
                                                    direction: 'row',
                                                    position: { vertical: 'bottom', horizontal: 'middle' },
                                                },
                                            }}
                                            sx={{
                                                width: '100%',
                                                [`& .${axisClasses.left} .${axisClasses.label}`]: {
                                                    fill: '#9a9088',
                                                },
                                                [`& .${axisClasses.bottom} .${axisClasses.tickLabel}`]: {
                                                    fill: '#9a9088',
                                                },
                                                [`& .${axisClasses.left} .${axisClasses.tickLabel}`]: {
                                                    fill: '#9a9088',
                                                },
                                                '& .MuiChartsAxis-line': {
                                                    stroke: '#332f2b',
                                                },
                                                '& .MuiChartsAxis-tick': {
                                                    stroke: '#332f2b',
                                                },
                                                '& .MuiChartsTooltip-root': {
                                                    backgroundColor: '#1a1918',
                                                    border: '1px solid #332f2b',
                                                    borderRadius: 8,
                                                    color: '#f0e8dc',
                                                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                                                },
                                                overflowX: 'auto'
                                            }}
                                        />
                                    </Box>
                                </ChartCard>
                            </Grid>

                            {/* Most Selling Publications & Stock Availability */}
                            <Grid item xs={12} md={6} sx={{ mb: 4 }}>
                                <ChartCard sx={{ height: '100%' }}>
                                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                                        Most Selling Publications
                                    </Typography>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                        {bestSellers.map((book, idx) => (
                                            <Box key={idx} sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 2,
                                                flexWrap: 'wrap',
                                                flexDirection: { xs: 'column', sm: 'row' }
                                            }}>
                                                <Typography variant="body2" sx={{ color: '#d4a04a', fontWeight: 600, minWidth: 40 }}>
                                                    {idx + 1}
                                                </Typography>
                                                <Typography variant="body2" sx={{ minWidth: { xs: '100%', sm: 200 }, flex: 1 }}>
                                                    {book}
                                                </Typography>
                                                <LinearProgress
                                                    variant="determinate"
                                                    value={100 - (idx * 15)}
                                                    sx={{
                                                        flex: { xs: '100%', sm: 2 },
                                                        minWidth: { xs: '100%', sm: 150 },
                                                        backgroundColor: '#332f2b',
                                                        borderRadius: 2,
                                                        height: 6,
                                                        '& .MuiLinearProgress-bar': {
                                                            backgroundColor: '#d4a04a',
                                                            borderRadius: 2
                                                        }
                                                    }}
                                                />
                                                <Typography variant="caption" sx={{ color: '#9a9088', minWidth: 45 }}>
                                                    {100 - (idx * 15)}%
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Box>
                                </ChartCard>
                            </Grid>

                            <Grid item xs={12} md={6} sx={{ mb: 4 }}>
                                <ChartCard sx={{ height: '100%' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
                                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                            Stock Availability
                                        </Typography>
                                        <Button
                                            size="small"
                                            sx={{ color: '#d4a04a', textTransform: 'none' }}
                                            onClick={() => setSection('inventory')}
                                        >
                                            View All →
                                        </Button>
                                    </Box>
                                    <Box sx={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        width: '100%',
                                        overflowX: 'auto'
                                    }}>
                                        <PieChart
                                            {...settings}
                                            sx={{
                                                width: '100%',
                                                [`.${pieClasses.series}[data-series="outer"] .${pieClasses.arc}`]: {
                                                    opacity: 0.6,
                                                },
                                            }}
                                        />
                                    </Box>
                                </ChartCard>
                            </Grid>
                        </Grid>
                    </Box>
                )}
                {/* INVENTORY SECTION */}
                {section === 'inventory' && (
                    <Box sx={{ width: '100%', maxWidth: '1600px', mx: 'auto' }}>
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: { xs: 'flex-start', sm: 'center' },
                                flexDirection: { xs: 'column', sm: 'row' },
                                gap: 2,
                                mb: 4
                            }}
                        >
                            <Box sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                width: { xs: '100%', sm: 'auto' }
                            }}>
                                <Typography
                                    variant="h4"
                                    fontWeight={700}
                                    sx={{
                                        color: '#f0e8dc',
                                        fontFamily: "'Playfair Display', serif",
                                        fontSize: { xs: '1.75rem', sm: '2rem', md: '2.25rem' }
                                    }}
                                >
                                    Inventory
                                </Typography>

                                <Typography
                                    variant="body2"
                                    sx={{ color: '#9a9088', mt: 0.5 }}
                                >
                                    Your store inventory overview.
                                </Typography>
                            </Box>
                        </Box>
                        <BookInventoryTable
                            rows={inventoryData}
                            loading={inventoryLoading}
                            rowCount={inventoryTotal}
                            paginationModel={inventoryPagination}
                            onPaginationModelChange={setInventoryPagination}
                            onEdit={handleEditBook}
                            onDelete={handleDeleteBook}
                            onView={handleViewBook}
                        />
                    </Box>
                )}

                {/* ORDERS SECTION */}
                {section === 'orders' && (
                    <Box sx={{ width: '100%', maxWidth: '1600px', mx: 'auto' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                <Typography variant="h4" fontWeight={700} sx={{ color: '#f0e8dc', fontFamily: "'Playfair Display', serif" }}>
                                    Orders
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#9a9088', mt: 0.5 }}>
                                    Manage customer orders and status.
                                </Typography>
                            </Box>
                        </Box>
                        <OrdersTable
                            rows={ordersData}
                            loading={ordersLoading}
                            rowCount={ordersTotal}
                            paginationModel={ordersPagination}
                            onPaginationModelChange={setOrdersPagination}
                            onStatusChange={handleOrderStatusChange}
                            onView={(order) => console.log('View order:', order)}
                        />
                    </Box>
                )}

            </MainContent>
            {/* Modal Component */}
            <FullScreenModal
                open={modalOpen}
                onClose={handleCloseModal}
                title={modalTitle}
            >
                {modalContent}
            </FullScreenModal>
        </Box>
    );
}

export default Dashboard;