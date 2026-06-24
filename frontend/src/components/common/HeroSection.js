import React, { useState, useEffect } from 'react';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Image1 from "../images/Gabs01.png";
import Image2 from "../images/LAW20.png";
import Image3 from "../images/POLICIES01.png";
import Book1 from "../images/INDEXES.png";
import Book2 from "../images/Constituation.png";
import 'react-slideshow-image/dist/styles.css';
import { Zoom } from 'react-slideshow-image';
import { styled } from '@mui/material/styles';
import Paper from '@mui/material/Paper';
import Divider from '@mui/material/Divider';
import { useNavigate } from 'react-router-dom';


const Item = styled(Paper)(({ theme }) => ({
    paddingLeft: 0,
}));

// Extract content for each book
const bookExtracts = {
    [Image1]: {
        title: "INDEXES",
        author: "Government Publications",
        description: "A comprehensive collection of official indexes, catalogs, and bibliographic resources. Essential for researchers, librarians, and legal professionals seeking organized access to government documents and publications.",
        excerpt: "This authoritative index serves as your gateway to Botswana's legislative and policy framework, meticulously organized for quick reference and scholarly research.",
        pages: "450+",
        year: "2024",
        isbn: "978-99912-7-808-7"
    },
    [Image2]: {
        title: "THE CONSTITUTION",
        author: "Republic of Botswana",
        description: "The supreme law of the Republic of Botswana, establishing the framework for governance, fundamental rights, and the structure of government institutions.",
        excerpt: "A defining document that shapes the nation's democratic principles, enshrining the rule of law, human dignity, and the separation of powers that guide Botswana's constitutional democracy.",
        pages: "320",
        year: "2024 Edition",
        isbn: "978-99912-7-806-3"
    },
    [Image3]: {
        title: "POLICIES & LEGISLATION",
        author: "Ministry of Justice",
        description: "A comprehensive compilation of national policies, legislative frameworks, and regulatory guidelines governing various sectors of Botswana's development.",
        excerpt: "Essential reading for policymakers, legal practitioners, and citizens seeking to understand the legal and policy landscape shaping Botswana's governance and development agenda.",
        pages: "580",
        year: "2024",
        isbn: "978-99912-7-812-4"
    }
};

const slides = [
    {
        image: Image1,
        book: Book1,
        title: "Government Bookshop",
        subtitle: "Explore & stay informed with our updated collection",
        buttonText: "BROWSE PUBLICATIONS",
        buttonLink: "/categories"
    },
    {
        image: Image2,
        book: Book2,
        title: "Government Bookshop",
        subtitle: "Explore & stay informed with our updated collection",
        buttonText: "BROWSE REPORTS",
        buttonLink: "/categories"
    },
    {
        image: Image3,
        book: Book2,
        title: "Government Bookshop",
        subtitle: "Explore & stay informed with our updated collection",
        buttonText: "BROWSE LEGISLATION",
        buttonLink: "/categories"
    }
];

function HeroSection() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const errorHandler = (e) => {
            if (e.message === 'ResizeObserver loop completed with undelivered notifications.') {
                const resizeObserverErr = document.getElementById('webpack-dev-server-client-overlay');
                if (resizeObserverErr) {
                    resizeObserverErr.style.display = 'none';
                }
                e.stopImmediatePropagation();
            }
        };

        window.addEventListener('error', errorHandler);

        return () => {
            window.removeEventListener('error', errorHandler);
        };
    }, []);

    const currentExtract = bookExtracts[slides[currentSlide]?.image] || bookExtracts[Image1];

    const handleBrowseSection = () => {
    const currentButtonLink = slides[currentSlide].buttonLink;
    if (currentButtonLink) {
        navigate(currentButtonLink);
    }
};

    return (
        <Grid id="home" container spacing={2} sx={{ marginTop: '55px', width: '100%', position: 'relative' }}>
            <Grid size={12} sx={{ position: 'relative' }}>
                {/* Cinematic Gradient Overlay on Images */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'linear-gradient(135deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.5) 100%)',
                        zIndex: 5,
                        pointerEvents: 'none',
                    }}
                />
                
                {/* Vignette Effect */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        boxShadow: 'inset 0 0 150px rgba(0,0,0,0.5)',
                        zIndex: 5,
                        pointerEvents: 'none',
                        borderRadius: '0',
                    }}
                />

                <Zoom
                    scale={0.4}
                    transitionDuration={1000}
                    duration={5000}
                    arrows={false}
                    onChange={(from, to) => setCurrentSlide(to)}
                >
                    {slides.map((slide, index) => (
                        <img
                            alt='slides'
                            key={index}
                            style={{ 
                                width: '100%', 
                                height: '600px', 
                                display: 'block', 
                                objectFit: 'cover',
                                filter: 'brightness(0.85) contrast(1.05) saturate(1.1)',
                            }}
                            src={slide.image}
                        />
                    ))}
                </Zoom>

                {/* Main Overlay with Cinematic Lighting */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'flex-start',
                        backgroundColor: 'rgba(0, 0, 0, 0.25)',
                        background: 'radial-gradient(circle at 30% 50%, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.6) 100%)',
                        color: 'white',
                        px: { xs: 2, md: 6 },
                        py: { xs: 2, md: 3 },
                        zIndex: 10,
                    }}
                >
                    {/* Subtle Light Beam Effect */}
                    <Box
                        sx={{
                            position: 'absolute',
                            top: '-20%',
                            left: '-10%',
                            width: '40%',
                            height: '140%',
                            background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 100%)',
                            transform: 'skewX(-15deg)',
                            pointerEvents: 'none',
                            zIndex: 0,
                        }}
                    />

                    <Box sx={{ mb: 3, position: 'relative', zIndex: 1 }}>
                        <Typography
                            variant="h4"
                            sx={{
                                fontWeight: 'bold',
                                fontSize: { xs: '1.5rem', sm: '2rem', md: '2.8rem' },
                                maxWidth: '600px',
                                textShadow: '2px 2px 8px rgba(0,0,0,0.5)',
                                background: 'linear-gradient(135deg, #ffffff 0%, #e0d8cc 100%)',
                                backgroundClip: 'text',
                                WebkitBackgroundClip: 'text',
                                color: 'transparent',
                                animation: 'fadeInUp 0.8s ease-out',
                                letterSpacing: '-0.02em',
                            }}
                        >
                            {slides[currentSlide].title}
                        </Typography>

                        <Typography
                            variant="h6"
                            sx={{
                                mb: 2,
                                maxWidth: '500px',
                                fontSize: { xs: '0.9rem', sm: '1rem', md: '1.2rem' },
                                color: '#e8e0d4',
                                textShadow: '1px 1px 4px rgba(0,0,0,0.4)',
                                animation: 'fadeInUp 0.8s ease-out 0.15s both',
                                lineHeight: 1.5,
                                fontWeight: 400,
                            }}
                        >
                            {slides[currentSlide].subtitle}
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', md: 'row' },
                            alignItems: 'flex-start',
                            gap: 4,
                            width: '100%',
                            position: 'relative',
                            zIndex: 1,
                        }}
                    >
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                gap: 2,
                                flexShrink: 0,
                                animation: 'float 3s ease-in-out infinite',
                                filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))',
                            }}
                        >
                            <Item
                                elevation={24}
                                sx={{
                                    height: { xs: '250px', sm: '300px', md: '350px' },
                                    width: { xs: '160px', sm: '200px', md: '230px' },
                                    borderTopLeftRadius: 30,
                                    borderTopRightRadius: 30,
                                    borderBottomLeftRadius: 30,
                                    borderBottomRightRadius: 30,
                                    border: '1px solid rgba(212, 160, 74, 0.4)',
                                    transition: 'transform 0.4s ease, box-shadow 0.4s ease, border-color 0.3s ease',
                                    boxShadow: '0 20px 40px rgba(0,0,0,0.4), 0 0 20px rgba(212,160,74,0.2)',
                                    '&:hover': {
                                        transform: 'translateY(-8px) scale(1.02)',
                                        border: '2px solid #dba92b',
                                        boxShadow: '0 30px 60px rgba(0,0,0,0.5), 0 0 30px rgba(212,160,74,0.4)',
                                    }
                                }}>
                                <Box
                                    component="img"
                                    src={slides[currentSlide].book}
                                    alt="book"
                                    sx={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        borderTopLeftRadius: 30,
                                        borderTopRightRadius: 30,
                                        borderBottomLeftRadius: 30,
                                        borderBottomRightRadius: 30,
                                    }}
                                />
                            </Item>

                            <Button
                                variant="contained"
                                size="large"
                                onClick={handleBrowseSection}
                                sx={{
                                    width: { xs: '160px', sm: '200px', md: '230px' },
                                    background: 'linear-gradient(135deg, #de9d12 0%, #c48a0a 100%)',
                                    borderRadius: '30px',
                                    padding: '12px 24px',
                                    fontSize: { xs: '0.8rem', md: '0.9rem' },
                                    fontWeight: 'bold',
                                    textTransform: 'none',
                                    transition: 'all 0.3s ease',
                                    animation: 'fadeInUp 0.8s ease-out 0.3s both',
                                    boxShadow: '0 8px 20px rgba(0,0,0,0.3), 0 0 15px rgba(222,157,18,0.3)',
                                    letterSpacing: '0.5px',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #e8b45a 0%, #d4a04a 100%)',
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 12px 30px rgba(0,0,0,0.4), 0 0 20px rgba(222,157,18,0.5)',
                                    }
                                }}
                            >
                                {slides[currentSlide].buttonText || 'BROWSE SECTION'}
                            </Button>
                        </Box>

                        
                        <Box
                            sx={{
                                flex: 1,
                                minWidth: 0,
                                animation: 'float 3s ease-in-out infinite 0.5s',
                            }}
                        >
                            <Paper
                                elevation={24}
                                sx={{
                                    background: 'rgba(26, 25, 24, 0.85)',
                                    backdropFilter: 'blur(16px)',
                                    borderRadius: '24px',
                                    border: '1px solid rgba(212, 160, 74, 0.4)',
                                    padding: { xs: 2, sm: 3, md: 4 },
                                    width: '40%',
                                    transition: 'all 0.4s ease',
                                    animation: 'fadeInUp 0.8s ease-out 0.2s both',
                                    boxShadow: '0 25px 50px rgba(0,0,0,0.3), 0 0 30px rgba(212,160,74,0.1)',
                                    '&:hover': {
                                        border: '1px solid rgba(212, 160, 74, 0.7)',
                                        background: 'rgba(26, 25, 24, 0.92)',
                                        boxShadow: '0 30px 60px rgba(0,0,0,0.4), 0 0 40px rgba(212,160,74,0.2)',
                                    }
                                }}
                            > 
                                <Typography
                                    variant="h5"
                                    sx={{
                                        fontWeight: 'bold',
                                        color: '#d4a04a',
                                        mb: 0.5,
                                        fontSize: { xs: '1.1rem', sm: '1.3rem', md: '1.5rem' },
                                        fontFamily: "'Playfair Display', serif",
                                        background: 'linear-gradient(135deg, #d4a04a 0%, #f0e8dc 100%)',
                                        backgroundClip: 'text',
                                        WebkitBackgroundClip: 'text',
                                    }}
                                >
                                    {currentExtract.title}
                                </Typography>

                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: '#c0b8a8',
                                        mb: 1.5,
                                        fontSize: '0.75rem',
                                        letterSpacing: '0.5px',
                                        textTransform: 'uppercase',
                                    }}
                                >
                                    by {currentExtract.author}
                                </Typography>

                                <Divider sx={{ 
                                    backgroundColor: 'rgba(212,160,74,0.3)', 
                                    my: 1.5,
                                    boxShadow: '0 0 5px rgba(212,160,74,0.2)',
                                }} />

                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: '#e8e0d4',
                                        mb: 1.5,
                                        lineHeight: 1.6,
                                        fontSize: '0.85rem',
                                        fontWeight: 300,
                                    }}
                                >
                                    {currentExtract.description}
                                </Typography>

                                <Box
                                    sx={{
                                        background: 'linear-gradient(135deg, rgba(212,160,74,0.12) 0%, rgba(212,160,74,0.06) 100%)',
                                        borderRadius: '12px',
                                        p: 1.5,
                                        mb: 1.5,
                                        borderLeft: '3px solid #d4a04a',
                                        backdropFilter: 'blur(4px)',
                                    }}
                                >
                                    <Typography
                                        variant="body2"
                                        sx={{
                                            color: '#d4c8b0',
                                            fontStyle: 'italic',
                                            lineHeight: 1.5,
                                            fontSize: '0.85rem',
                                            fontWeight: 300,
                                        }}
                                    >
                                        "{currentExtract.excerpt}"
                                    </Typography>
                                </Box>

                                {/* Book Details Grid */}
                                <Grid container spacing={1} sx={{ mt: 0.5 }}>
                                    <Grid item xs={4}>
                                        <Typography variant="caption" sx={{ color: '#9a9088', display: 'block', fontSize: '0.65rem', fontWeight: 500 }}>
                                            Pages
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#d4a04a', fontWeight: 600, fontSize: '0.8rem' }}>
                                            {currentExtract.pages}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={4}>
                                        <Typography variant="caption" sx={{ color: '#9a9088', display: 'block', fontSize: '0.65rem', fontWeight: 500 }}>
                                            Year
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#d4a04a', fontWeight: 600, fontSize: '0.8rem' }}>
                                            {currentExtract.year}
                                        </Typography>
                                    </Grid>
                                    <Grid item xs={4}>
                                        <Typography variant="caption" sx={{ color: '#9a9088', display: 'block', fontSize: '0.65rem', fontWeight: 500 }}>
                                            ISBN
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: '#f0e8dc', fontWeight: 500, fontSize: '0.7rem' }}>
                                            {currentExtract.isbn}
                                        </Typography>
                                    </Grid>
                                </Grid>

                                {/* View Details Link */}
                                {/* <Button
                                    variant="text"
                                    size="small"
                                    sx={{
                                        color: '#d4a04a',
                                        mt: 1.5,
                                        p: 0,
                                        textTransform: 'none',
                                        fontWeight: 500,
                                        fontSize: '0.75rem',
                                        '&:hover': {
                                            backgroundColor: 'transparent',
                                            color: '#e8b45a',
                                            transform: 'translateX(6px)',
                                            textShadow: '0 0 8px rgba(212,160,74,0.5)',
                                        },
                                        transition: 'transform 0.2s ease, color 0.2s ease',
                                    }}
                                    endIcon="→"
                                >
                                    Read full extract
                                </Button> */}
                            </Paper>
                        </Box>
                    </Box>
                </Box>

                <style>
                    {`
                        @keyframes fadeInUp {
                            from {
                                opacity: 0;
                                transform: translateY(30px);
                            }
                            to {
                                opacity: 1;
                                transform: translateY(0);
                            }
                        }
                        
                        @keyframes float {
                            0% {
                                transform: translateY(0px);
                            }
                            50% {
                                transform: translateY(-12px);
                            }
                            100% {
                                transform: translateY(0px);
                            }
                        }

                        @keyframes softPulse {
                            0% {
                                opacity: 0.3;
                            }
                            50% {
                                opacity: 0.6;
                            }
                            100% {
                                opacity: 0.3;
                            }
                        }
                    `}
                </style>
            </Grid>
        </Grid>
    );
}

export default HeroSection;