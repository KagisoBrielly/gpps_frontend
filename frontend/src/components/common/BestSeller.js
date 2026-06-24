import React, { useState } from 'react';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import Book1 from "../images/INDEXES.png";
import Book2 from "../images/Constituation.png";
import Book3 from "../images/GAMBLING.png";
import Book4 from "../images/citizenship.png";
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { useCart } from '../LocalCartContext';

const Item = styled(Paper)(({ theme }) => ({
    paddingLeft: 0,
}));

const BackgroundImg = require('../images/banner2.png');

const Books = [
    {
        id: 1,
        book: Book1,
        title: "Index and Annotations",
        chapter: "Report",
        price: 15.00,
        stock: 25,
        isbn: "978-99912-7-808-7",
        author: "Government Publications"
    },
    {
        id: 2,
        book: Book2,
        title: "Constitution",
        chapter: "Chapter 1",
        price: 15.00,
        stock: 50,
        isbn: "978-99912-7-806-3",
        author: "Republic of Botswana"
    },
    {
        id: 3,
        book: Book3,
        title: "Gambling",
        chapter: "Chapter 19:03",
        price: 40.00,
        stock: 10,
        isbn: "978-99912-7-820-9",
        author: "Ministry of Justice"
    },
    {
        id: 4,
        book: Book4,
        title: "Citizenship",
        chapter: "Chapter 01:01",
        price: 15.00,
        stock: 30,
        isbn: "978-99912-7-816-2",
        author: "Ministry of Home Affairs"
    }
];

function BestSeller() {
    const [addedToCart, setAddedToCart] = useState({});
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');
    const { addToCart } = useCart();

    // Function to handle adding to cart (same as CategoryBookTable)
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

        // Reset the added state after 2 seconds
        setTimeout(() => {
            setAddedToCart(prev => ({ ...prev, [book.id]: false }));
        }, 2000);
    };

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false);
    };

    return (
        <Box flexGrow={1}>
            <Grid container spacing={2}
                sx={{
                    backgroundImage: `url(${BackgroundImg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    backgroundAttachment: 'scroll',
                    position: 'relative',
                    width: '100%',
                    minHeight: '100vh',
                    justifyContent: 'center',
                    alignItems: 'center',
                    display: 'flex',
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(149, 196, 234, 0.35)',
                        zIndex: 1
                    }
                }}>

                <Grid item sx={{ position: 'relative', zIndex: 2, textAlign: 'center', width: '100%' }}>
                    <Typography variant="h4" sx={{ fontFamily: 'roboto', fontWeight: 'bold',  color: '#090909' }}>
                        Best Sellers
                    </Typography>
                    <Typography sx={{ fontFamily: 'Sans-serif', fontSize: 14, fontWeight: 'bold', paddingTop: 1, color: '#1a1a1a' }}>
                        The most loved books by our readers
                    </Typography>
                    <Grid
                        container
                        spacing={2}
                        rowSpacing={4}
                        columns={{ xs: 3, sm: 8, md: 12 }}
                        sx={{
                            paddingLeft: { xs: 1, sm: 2, md: 4 },
                            flexGrow: 1,
                            alignItems: 'center',
                            width: '100%',
                            marginTop: 5,
                            paddingBottom: 8,
                            justifyContent: 'center'
                        }}
                    >
                        {
                            Books.map((book, index) => {
                                const isAdded = addedToCart[book.id];
                                const isOutOfStock = book.stock === 0;
                                
                                return (
                                    <Grid
                                        key={index}
                                        item
                                        xs={12}
                                        sm={6}
                                        md={3}
                                        sx={{
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            display: 'flex',
                                        }}
                                    >
                                        <Item
                                            elevation={20}
                                            sx={{
                                                height: '480px',
                                                width: '600px',
                                                maxWidth: '280px',
                                                minWidth: '200px',
                                                borderTopLeftRadius: 30,
                                                borderTopRightRadius: 30,
                                                borderBottomLeftRadius: 30,
                                                borderBottomRightRadius: 30,
                                                marginRight: { xs: 0, sm: 2, md: 5 },
                                                border: '2px solid #5e7f9f',
                                                transition: 'transform 0.2s',
                                                
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    border: '2px solid #dba92b'
                                                }
                                            }}>
                                            <Box
                                                component="img"
                                                src={book.book}
                                                alt={book.title}
                                                sx={{
                                                    width: '100%',
                                                    height: '350px',
                                                    objectFit: 'cover',
                                                    borderTopLeftRadius: 30,
                                                    borderTopRightRadius: 30,
                                                }}
                                            />
                                            <Box sx={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                padding: '8px 32px',
                                            }}>
                                                <Typography sx={{
                                                    fontFamily: "-moz-initial",
                                                    fontSize: 20,
                                                    fontWeight: 'bold',
                                                    color: '#000000'
                                                }}>
                                                    {book.title}
                                                </Typography>
                                                <Typography sx={{ fontWeight: 'regular', color: '#262625' }}>
                                                    {book.chapter}
                                                </Typography>
                                                <Typography sx={{ fontWeight: 'bold', color: '#744b09', mt: 1 }}>
                                                    P {book.price.toFixed(2)}
                                                </Typography>
                                                <Box sx={{
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                    gap: 6,
                                                    flexWrap: 'wrap',
                                                    mb: 2,
                                                    mt: 1,
                                                }}>
                                                    <Button
                                                        variant={isAdded ? "outlined" : "contained"}
                                                        size="medium"
                                                        onClick={() => handleAddToCart(book)}
                                                        disabled={isOutOfStock}
                                                        sx={{
                                                            width: '180px',
                                                            backgroundColor: isAdded ? '#1e1f1e' : '#de9d12',
                                                            color: isAdded ? '#4caf50' : '#ffffff',
                                                            borderColor: '#4caf50',
                                                            borderRadius: '30px',
                                                            textTransform: 'none',
                                                            fontWeight: 'bold',
                                                            '&:hover': {
                                                                backgroundColor: isAdded ? 'rgba(76,175,80,0.1)' : '#c48a0a',
                                                            }
                                                        }}
                                                    >
                                                        {isAdded ? 'ADDED ✓' : isOutOfStock ? 'OUT OF STOCK' : 'ADD TO CART'}
                                                    </Button>
                                                </Box>
                                            </Box>
                                        </Item>
                                    </Grid>
                                );
                            })
                        }
                    </Grid>
                </Grid>
            </Grid>

            {/* Snackbar for feedback */}
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={2000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert 
                    onClose={handleCloseSnackbar} 
                    severity={snackbarSeverity}
                    sx={{ width: '100%' }}
                >
                    {snackbarMessage}
                </Alert>
            </Snackbar>
        </Box>
    );
}

export default BestSeller;