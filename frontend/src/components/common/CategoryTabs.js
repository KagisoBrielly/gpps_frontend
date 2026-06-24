import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Tabs,
    Tab,
    Button,
    CircularProgress,
    Alert,
    Snackbar
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { styled } from '@mui/material/styles';
import { useCart } from '../LocalCartContext';
import Book1 from "../images/INDEXES.png";
import Book2 from "../images/Constituation.png";
import Book3 from "../images/GAMBLING.png";
import Book4 from "../images/citizenship.png";

// Styled components matching your coding style
const CategoryCard = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(2),
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    borderRadius: '12px',
    position: 'relative',
    overflow: 'hidden',
    '&:hover': {
        transform: 'translateY(-8px)',
        boxShadow: theme.shadows[8],
    }
}));

const Item = styled(Paper)(({ theme }) => ({
    margin: 0,
    transition: 'transform 0.2s',
    flexShrink: 0, // Prevents cards from shrinking
    '&:hover': {
        transform: 'translateY(-4px)',
        border: '2px solid #dba92b !important'
    }
}));

const CategoryTabs = ({ onAddToCart, apiEndpoint = '/api/books' }) => {
    const [activeTab, setActiveTab] = useState(0);
    const [books, setBooks] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cartItems, setCartItems] = useState({});
    const [addedToCart, setAddedToCart] = useState({});
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const { addToCart } = useCart();

    // Tab categories
    const categories = [
        { id: 'gazette', label: 'Gazette' },
        { id: 'reports', label: 'Law Reports' },
        { id: 'statute', label: 'Statute Laws' },
        { id: 'index', label: 'Indexes' },
        { id: 'policy', label: 'Policies' },
        { id: 'revision', label: 'Revision Order' },
        { id: 'bestseller', label: 'Best Sellers' }
    ];

    useEffect(() => {
        fetchBooks();
    }, []);

    const fetchBooks = async () => {
        try {
            setLoading(true);
            // Dummy data with stock information
            const BooksData = {
                gazette: [
                    {
                        id: 1,
                        title: "Index AND Annotations",
                        chapter: "Chapter 19:03",
                        price: 15.00,
                        category: "gazette",
                        stock: 10,
                        book: Book1
                    },
                    {
                        id: 2,
                        title: "Constitution of Botswana",
                        chapter: "Chapter 19:03",
                        price: 40.00,
                        category: "gazette",
                        stock: 5,
                        book: Book2
                    },
                    {
                        id: 3,
                        title: "Citizenship Act",
                        chapter: "Chapter 01:01",
                        price: 15.00,
                        category: "gazette",
                        stock: 4,
                        book: Book3
                    },
                    {
                        id: 4,
                        title: "Gambling Act",
                        chapter: "Chapter 01:01",
                        price: 40.00,
                        category: "gazette",
                        stock: 8,
                        book: Book4
                    },
                    {
                        id: 5,
                        title: "Citizenship Act",
                        chapter: "Chapter 01:01",
                        price: 15.00,
                        category: "gazette",
                        stock: 4,
                        book: Book3
                    }
                ],
                reports: [
                    {
                        id: 5,
                        title: "Index AND Annotations",
                        chapter: "Chapter 19:03",
                        price: 15.00,
                        category: "reports",
                        stock: 12,
                        book: Book1
                    },
                    {
                        id: 6,
                        title: "Constitution of Botswana",
                        chapter: "Chapter 19:03",
                        price: 15.00,
                        category: "reports",
                        stock: 7,
                        book: Book2
                    },
                    {
                        id: 7,
                        title: "Gambling Act",
                        chapter: "Chapter 01:01",
                        price: 15.00,
                        category: "reports",
                        stock: 3,
                        book: Book4
                    }
                ],
                statute: [
                    {
                        id: 8,
                        title: "Code of Federal Regulations",
                        chapter: "Part 150",
                        price: 89.00,
                        category: "statute",
                        stock: 4,
                        book: Book3
                    }
                ],
                index: [
                    {
                        id: 9,
                        title: "Application for Citizenship",
                        chapter: "Form 01",
                        price: 5.00,
                        category: "index",
                        stock: 20,
                        book: Book1
                    }
                ],
                policy: [
                    {
                        id: 10,
                        title: "Weekly Law Report",
                        chapter: "Subscription",
                        price: 299.00,
                        category: "policy",
                        stock: 2,
                        book: Book3
                    }
                ],
                revision: [
                    {
                        id: 11,
                        title: "Understand Government",
                        chapter: "revision 101",
                        price: 25.00,
                        category: "revision",
                        stock: 15,
                        book: Book4
                    }
                ],
                bestseller: [
                    {
                        id: 19,
                        title: "Understand Government",
                        chapter: "Chapter 1",
                        price: 25.00,
                        category: "bestseller",
                        stock: 15,
                        book: Book4
                    },
                    {
                        id: 55,
                        title: "Citizenship Act",
                        chapter: "Chapter 01:01",
                        price: 15.00,
                        category: "bestseller",
                        stock: 4,
                        book: Book3
                    },
                    {
                        id: 36,
                        title: "Gambling Act",
                        chapter: "Chapter 01:01",
                        price: 40.00,
                        category: "bestseller",
                        stock: 8,
                        book: Book4
                    }
                ]
            };

            // Simulate API delay
            setTimeout(() => {
                setBooks(BooksData);
                setLoading(false);
            }, 500);
        } catch (err) {
            setError('Failed to load books. Please try again later.');
            setLoading(false);
            console.error('Error fetching books:', err);
        }
    };

    const handleTabChange = (event, newValue) => {
        setActiveTab(newValue);
    };

    const handleAddToCart = (book) => {
        if (book.stock === 0) {
            setSnackbarMessage(`Sorry, "${book.title}" is out of stock!`);
            setSnackbarSeverity('error');
            setSnackbarOpen(true);
            return;
        }

        addToCart(book, 1);
        setAddedToCart(prev => ({ ...prev, [book.id]: true }));
        setSnackbarMessage(`✓ "${book.title}" added to cart!`);
        setSnackbarSeverity('success');
        setSnackbarOpen(true);

        // Update cart items count
        setCartItems(prev => {
            const newItems = { ...prev };
            if (newItems[book.id]) {
                newItems[book.id].quantity += 1;
            } else {
                newItems[book.id] = { ...book, quantity: 1 };
            }
            return newItems;
        });

        // Reset the added state after 2 seconds
        setTimeout(() => {
            setAddedToCart(prev => ({ ...prev, [book.id]: false }));
        }, 2000);
    };

    const handleBookClick = (book) => {
        //Show book details on a modal
        console.log('Book clicked:', book);
    };

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <CircularProgress sx={{ color: '#dba92b' }} />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
                <Button variant="contained" onClick={fetchBooks}>Retry</Button>
            </Box>
        );
    }

    const currentBooks = books[categories[activeTab]?.id] || [];

    return (
        <>
            <Box sx={{ width: '100%', bgcolor: '#f5f5f5', overflow: 'hidden' }}>
                {/* Tabs Header */}
                <Paper
                    elevation={0}
                    sx={{
                        borderBottom: 1,
                        borderColor: 'divider',
                        bgcolor: '#211a1a',
                        color: '#fff',
                        borderRadius: '0 0 0 0',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center'
                    }}
                >
                    <Tabs
                        value={activeTab}
                        onChange={handleTabChange}
                        variant="scrollable"
                        scrollButtons="auto"
                        allowScrollButtonsMobile
                        sx={{
                            '& .MuiTab-root': {
                                textTransform: 'none',
                                fontWeight: 'bold',
                                fontSize: '1rem',
                                py: 2,
                                px: 3,
                                color: '#fff',
                                '&.Mui-selected': {
                                    color: '#dba92b',
                                },
                            },
                            '& .MuiTabs-indicator': {
                                backgroundColor: '#dba92b',
                                height: 3,
                            },
                        }}
                    >
                        {categories.map((category, index) => (
                            <Tab key={index} label={category.label} />
                        ))}
                    </Tabs>
                </Paper>

                {/* Books Horizontal Scroll Container */}
                <Box sx={{ p:0.5, pb:0}}>
                    {currentBooks.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 8 }}>
                            <Typography variant="h6" color="text.secondary">
                                No books available in this category
                            </Typography>
                        </Box>
                    ) : (
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'row',
                                overflowX: 'auto',
                                overflowY: 'hidden',
                                gap: 2,
                                pb: 2,
                                pt: 2,
                                '&::-webkit-scrollbar': {
                                    height: 2,
                                },
                                '&::-webkit-scrollbar-track': {
                                    backgroundColor: '#f1f1f1',
                                    borderRadius: 4,
                                },
                                '&::-webkit-scrollbar-thumb': {
                                    backgroundColor: '#dba92b',
                                    borderRadius: 4,
                                    '&:hover': {
                                        backgroundColor: '#c49a1f',
                                    },
                                },
                            }}
                        >
                            {currentBooks.map((book, index) => {
                                const isAdded = addedToCart[book.id];
                                const isOutOfStock = book.stock === 0;

                                return (
                                    <Item
                                        key={index}
                                        elevation={20}
                                        onClick={() => handleBookClick(book)}
                                        sx={{
                                            height: '350px',
                                            width: '200px',
                                            borderTopLeftRadius: 20,
                                            borderTopRightRadius: 20,
                                            borderBottomLeftRadius: 20,
                                            borderBottomRightRadius: 20,
                                            border: '2px solid #5e7f9f',
                                            cursor: 'pointer',
                                            backgroundColor: '#fff',
                                            flexShrink: 0,
                                            '&:hover': {
                                                transform: 'translateY(-4px)',
                                                border: '2px solid #dba92b'
                                            }
                                        }}
                                    >
                                        <Box
                                            component="img"
                                            src={book.book || 'https://via.placeholder.com/280x350?text=Book+Cover'}
                                            alt={book.title}
                                            sx={{
                                                width: '200px',
                                                height: '250px',
                                                objectFit: 'cover',
                                                borderTopLeftRadius: 20,
                                                borderTopRightRadius: 20,
                                            }}
                                            onError={(e) => {
                                                e.target.src = 'https://via.placeholder.com/280x350?text=No+Image';
                                            }}
                                        />
                                        <Box sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'flex-start',
                                            alignItems: 'flex-start',
                                            padding: '8px 16px',
                                            width: '100%'
                                        }}>
                                            <Typography sx={{
                                                fontFamily: "-moz-initial",
                                                fontSize: 14,
                                                fontWeight: 'bold',
                                                color: '#000000',
                                                mb: 0.2,
                                            }}>
                                                {book.title.length > 30 ? book.title.substring(0, 30) + '...' : book.title}
                                            </Typography>

                                            <Typography sx={{ fontWeight: 'regular', color: '#262625', fontSize: 12 }}>
                                                {book.chapter}
                                            </Typography>

                                            {book.subtitle && (
                                                <Typography sx={{ fontWeight: 'light', color: '#666', fontSize: 12, mt: 0.5 }}>
                                                    {book.subtitle}
                                                </Typography>
                                            )}

                                            {/* Price and Button Container - Inline with button on the right */}
                                            <Box sx={{
                                                display: 'flex',
                                                flexDirection: 'row',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                mt: 1,
                                                gap: 3
                                            }}>
                                                <Typography sx={{
                                                    fontWeight: 'bold',
                                                    color: '#744b09',
                                                    fontSize: 18,
                                                    flex: 1
                                                }}>
                                                    P {book.price.toFixed(2)}
                                                </Typography>

                                                <Button
                                                    className="add-to-cart-btn"
                                                    size="small"
                                                    variant="contained"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleAddToCart(book);
                                                    }}
                                                    sx={{
                                                        backgroundColor: isAdded ? 'transparent' : '#1c1913',
                                                        color: isAdded ? '#4caf50' : '#ffffff',
                                                        borderColor: '#4caf50',
                                                        borderRadius: '20px',
                                                        textTransform: 'none',
                                                        fontWeight: 'bold',
                                                        '&:hover': {
                                                            backgroundColor: isAdded ? 'rgba(76,175,80,0.1)' : '#e7a20e',
                                                        },
                                                        whiteSpace: 'nowrap'
                                                    }}
                                                >
                                                    <AddShoppingCartIcon sx={{ fontSize: 16, mr: 0.5 }} />
                                                    {isAdded ? '✓' : isOutOfStock ? 'OUT OF STOCK' : 'to cart'}
                                                </Button>
                                            </Box>
                                        </Box>
                                    </Item>
                                );
                            })}
                        </Box>
                    )}
                </Box>
            </Box>

            <Snackbar
                open={snackbarOpen}
                autoHideDuration={3000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbarSeverity}
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </>
    );
};

export default CategoryTabs;