import React, { useState, useEffect } from 'react';
import { DataGrid } from '@mui/x-data-grid';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { useCart } from '../LocalCartContext';
import CartIcon from '../common/CartIcon';


function CategoryBookTable({ category, onClose, onView, onAddToCart, onViewBook }) {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cartItems, setCartItems] = useState({});
    const [addedToCart, setAddedToCart] = useState({});
    const { addToCart } = useCart();


    useEffect(() => {
        //fetchBooksByCategory();
        // Simulate API delay
        setTimeout(() => {
            const sampleData = getSampleBooksByCategory(category);
            setBooks(sampleData);
            setLoading(false);
        }, 500);

        // eslint-disable-next-line 
    }, [category]);

    // Function to handle adding to cart
    const handleAddToCart = (book) => {
        if (book.stock === 0) {
            console.log(`Sorry, "${book.title}" is out of stock!`);

            return;
        }

        addToCart(book, 1);
        setAddedToCart(prev => ({ ...prev, [book.id]: true }));
        console.log(`✓ "${book.title}" added to cart!`);


        // Reset the added state after 2 seconds
        setTimeout(() => {
            setAddedToCart(prev => ({ ...prev, [book.id]: false }));
        }, 2000);
    };
    // const handleAddToCart = (book) => {
    //     // Update local cart state
    //     setCartItems(prev => ({
    //         ...prev,
    //         [book.id]: { ...book, quantity: (prev[book.id]?.quantity || 0) + 1 }
    //     }));

    //     // callback
    //     if (onAddToCart) {
    //         onAddToCart(book);
    //     }

    //     // to send to snackbar
    //     console.log(`Added "${book.title}" to cart`);
    // };

    // Function to check if book is in cart
    const isInCart = (bookId) => {
        return cartItems[bookId] && cartItems[bookId].quantity > 0;
    };



    //fetch books from Local Table
    const fetchBooksByCategory = async () => {
        setLoading(true);
        setError(null);

        try {
            setBooks(getSampleBooksByCategory(category));
        } catch (err) {
            console.error('Error fetching books:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // ACTUAL API CALL
    // const fetchBooksByCategory = async () => {
    //     setLoading(true);
    //     setError(null);

    //     try {
    // to eplace with actual endpoint(bookService)
    //         const data = await bookService.getBooksByCategory(category);
    //         setBooks(data);
    //     } catch (err) {
    //         console.error('Error fetching books:', err);
    //         setError(err.message);
    //     } finally {
    //         setLoading(false);
    //     }
    // };

    // Sample data for demonstration
    const getSampleBooksByCategory = (cat) => {
        const sampleBooks = {
            'Publications': [
                { id: 1, title: 'Government Annual Report 2024', author: 'Ministry of Finance', isbn: '9789991278018', description: 'Some description about this book', price: 45.00, stock: 50, year: 2024 },
                { id: 2, title: 'National Development Plan', author: 'Ministry of Economic Planning', isbn: '9789991278025', description: 'Some description about this book', price: 60.00, stock: 30, year: 2023 },
                { id: 3, title: 'Budget Speech 2025', author: 'Ministry of Finance', isbn: '9789991278032', description: 'Some description about this book', price: 25.00, stock: 100, year: 2025 },
            ],
            'Reports': [
                { id: 1, title: 'Economic Report 2024', author: 'Bank of Botswana', isbn: '9789991278049', description: 'Some description about this book', price: 55.00, stock: 40, year: 2024 },
                { id: 2, title: 'Health Sector Report', author: 'Ministry of Health', isbn: '9789991278056', description: 'Some description about this book', price: 35.00, stock: 25, year: 2023 },
            ],
            'Statute Laws': [
                { id: 1, title: 'Constitution of Botswana', author: 'Government of Botswana', isbn: '9789991278063', description: 'Some description about this book', price: 40.00, stock: 50, year: 2019 },
                { id: 2, title: 'Penal Code Amendment Act', author: 'Ministry of Justice', isbn: '9789991278070', description: 'Some description about this book', price: 30.00, stock: 35, year: 2022 },
            ],
            'Law Reports': [
                { id: 1, title: 'Botswana Law Reports Vol 1', author: 'Court of Appeal', isbn: '9789991278087', description: 'Some description about this book', price: 120.00, stock: 20, year: 2023 },
                { id: 2, title: 'Industrial Court Reports', author: 'Industrial Court', isbn: '9789991278094', description: 'Some description about this book', price: 85.00, stock: 15, year: 2024 },
            ],
            'Indexes': [
                { id: 1, title: 'Legal Index 2024', author: 'Attorney General', isbn: '9789991278100', description: 'Some description about this book', price: 50.00, stock: 30, year: 2024 },
                { id: 2, title: 'Subject Matter Index', author: 'Law Society', isbn: '9789991278117', description: 'Some description about this book', price: 45.00, stock: 25, year: 2023 },
            ],
            'Policies': [
                { id: 1, title: 'National Policy on Education', author: 'Ministry of Education', isbn: '9789991278124', description: 'Some description about this book', price: 35.00, stock: 60, year: 2022 },
                { id: 2, title: 'Trade Policy Framework', author: 'Ministry of Trade', isbn: '9789991278131', description: 'Some description about this book', price: 40.00, stock: 45, year: 2023 },
            ],
            'Revision Order': [
                { id: 1, title: 'Laws of Botswana Revision', author: 'Government Printer', isbn: '9789991278148', description: 'Some description about this book', price: 150.00, stock: 10, year: 2024 },
                { id: 2, title: 'Subsidiary Legislation', author: 'Ministry of Justice', isbn: '9789991278155', description: 'Some description about this book', price: 95.00, stock: 12, year: 2023 },
            ],
        };

        return sampleBooks[cat] || [];
    };

    //table columns
    const columns = [
        { field: 'id', headerName: 'ID', width: 70, headerAlign: 'center', align: 'center' },
        { field: 'title', headerName: 'Title', width: 300, headerAlign: 'left' },
        { field: 'author', headerName: 'Author', width: 200, headerAlign: 'left' },
        { field: 'isbn', headerName: 'ISBN', width: 180, headerAlign: 'left' },
        {
            field: 'description',
            headerName: 'Description',
            width: 300,
            headerAlign: 'left',
            renderCell: (params) => (
                <Box variant="body2" sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '280px'
                }}>
                    {params.value}
                </Box>
            ),
            sortable: false
        },
        {
            field: 'price',
            headerName: 'Price (P)',
            width: 120,
            type: 'number',
            headerAlign: 'right',
            align: 'right',
            renderCell: (params) => (
                <Box sx={{ fontWeight: 600, color: '#d4a04a' }}>
                    P {params.value?.toFixed(2)}
                </Box>
            )
        },
        {
            field: 'year',
            headerName: 'Year',
            width: 100,
            headerAlign: 'center',
            align: 'center'
        },
        {
            field: 'stock',
            headerName: 'Stock',
            width: 100,
            type: 'number',
            headerAlign: 'center',
            align: 'center',
            renderCell: (params) => {
                const stock = params.value;
                let color = '#4caf50';
                if (stock === 0) color = '#f44336';
                else if (stock <= 10) color = '#ff9800';

                return (
                    <Chip
                        label={stock}
                        size="small"
                        sx={{
                            backgroundColor: `${color}20`,
                            color: color,
                            fontWeight: 600,
                            minWidth: 50
                        }}
                    />
                );
            }
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 200,
            sortable: false,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params) => {
                const book = params.row;
                const inCart = isInCart(book.id);
                const isAdded = addedToCart[book.id];
                const isOutOfStock = book.stock === 0;

                return (
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', justifyContent: 'center' }}>
                        <IconButton
                            size="small"
                            onClick={() => onViewBook && onViewBook(book)}
                            sx={{ color: '#5a9ec9', '&:hover': { color: '#6fb3de' } }}
                            title="View Details"
                        >
                            <VisibilityIcon fontSize="small" />
                        </IconButton>
                        <Button
                            size="small"
                            variant={inCart ? "outlined" : "contained"}
                            onClick={() => handleAddToCart(book)}
                            startIcon={<ShoppingCartIcon />}
                            disabled={book.stock === 0}
                            sx={{
                                backgroundColor: inCart ? 'transparent' : '#4caf50',
                                color: inCart ? '#4caf50' : '#fff',
                                borderColor: '#4caf50',
                                textTransform: 'none',
                                fontSize: '0.7rem',
                                padding: '4px 8px',
                                minWidth: '90px',
                                '&:hover': {
                                    backgroundColor: inCart ? 'rgba(76,175,80,0.1)' : '#45a049',
                                }
                            }}
                        >
                            {isAdded ? 'Added ✓' : isOutOfStock ? 'Out of Stock' : 'Add to Cart'}

                        </Button>
                    </Box>
                )
            }
        }
    ];

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
                <CircularProgress sx={{ color: '#d4a04a' }} />
                <Typography sx={{ ml: 2, color: '#9a9088' }}>Loading {category} books...</Typography>
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="error" sx={{ mb: 2 }}>
                    Error loading books: {error}
                </Alert>
                <Button variant="contained" onClick={fetchBooksByCategory} sx={{ background: '#d4a04a' }}>
                    Retry
                </Button>
            </Box>
        );
    }

    return (
        <Box sx={{ width: '100%' }}>
            <Box sx={{
                px: { xs: 2, md: 5 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
            }}>
                <Typography variant="h5" sx={{ mb: 2, color: '#d4a04a', fontWeight: 600 }}>
                    {category} ({books.length} books)
                </Typography>
                <CartIcon/>
            </Box>

            <Paper sx={{
                height: 500,
                width: '100%',
                backgroundColor: '#1a1918',
                borderRadius: 2,
                overflow: 'hidden',
                '& .MuiDataGrid-root': { border: 'none', color: '#f0e8dc' },
                '& .MuiDataGrid-cell': { borderBottomColor: '#332f2b' },
                '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: '#87CEEB',
                    color: '#111111',
                    fontWeight: 700,
                },
                '& .MuiDataGrid-row:hover': {
                    backgroundColor: '#000000 !important',
                },
                '& .MuiCheckbox-root': {
                    color: '#889a8d',
                    '&.Mui-checked': { color: '#d4a04a' }
                }
            }}>
                <DataGrid
                    rows={books}
                    columns={columns}
                    initialState={{ pagination: { paginationModel: { page: 0, pageSize: 10 } } }}
                    pageSizeOptions={[5, 10, 25]}
                    sx={{
                        border: 0,
                        '& .MuiDataGrid-virtualScroller': {
                            backgroundColor: '#1a1918'
                        },

                        '& .MuiDataGrid-row': {
                            backgroundColor: '#1a1918',
                            '&.Mui-selected': {
                                backgroundColor: 'rgba(212,160,74,0.15) !important',
                                '&:hover': {
                                    backgroundColor: 'rgba(212,160,74,0.25) !important',
                                }
                            },
                            '&.Mui-selected.Mui-hovered': {
                                backgroundColor: 'rgba(212,160,74,0.25) !important',
                            }
                        },

                        '& .MuiDataGrid-row.Mui-hovered': {
                            backgroundColor: '#000000 !important',
                        },
                        '& .MuiDataGrid-row:hover': {
                            backgroundColor: '#000000 !important',
                        },

                        '& .MuiDataGrid-cell': {
                            backgroundColor: 'transparent',
                        },

                        '& .MuiDataGrid-main': {
                            backgroundColor: '#1a1918',
                        }
                    }}
                />
            </Paper>
        </Box>
    );
}

export default CategoryBookTable;