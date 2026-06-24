import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import Button from '@mui/material/Button';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const BackgroundImg = require('../images/bgWhite.jpg');

const FullScreenModal = ({
    open,
    onClose,
    title,
    children,
    showCloseButton = true,
    maxWidth = '100%',
    maxHeight = '100%'
}) => {
    return (
        <Modal
            open={open}
            onClose={onClose}
            aria-labelledby="modal-title"
            aria-describedby="modal-description"
            sx={{
                '& .MuiBackdrop-root': {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                },
            }}
        >
            <Box
                sx={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    width: '100vw',
                    height: '100vh',
                    bgcolor: '#222020',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    zIndex: 1300,
                }}
            >
                {/* Modal Header */}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        p: 1,
                        pl: 2,
                        pr: 2,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        bgcolor: '#95c4ea',
                        color: '#141313'
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'baseline' }}>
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
                                color: '#ffffff',
                                fontWeight: 'bold',
                                fontFamily: "sans-serif",
                                fontSize: { xs: '1.75rem', sm: '2rem', md: '2.25rem' }
                            }}
                        >
                            STORE
                        </Typography>
                    </Box>

                    <Typography
                        id="modal-title"
                        variant="h6"
                        component="h2"
                        sx={{
                            color: '#ffffff',
                            fontWeight: 'bold',
                            fontFamily: 'sans-serif',
                            fontSize: { xs: '0.75rem', sm: '1rem', md: '1.25rem' },
                            textAlign: 'center'
                        }}
                    >
                        {title}
                    </Typography>

                    {showCloseButton && (
                        <Button
                            onClick={onClose}
                            startIcon={<ArrowBackIcon />}
                            sx={{
                                color: '#000000',
                                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                                padding: '6px 16px',
                                borderRadius: '20px',
                                textTransform: 'none',
                                fontWeight: 600,
                                fontSize: '0.875rem',
                                '&:hover': {
                                    backgroundColor: 'rgba(0, 0, 0, 0.1)',
                                    color: '#ffffff'
                                },
                            }}
                        >
                            GO BACK
                        </Button>
                    )}
                </Box>

                <Box
                    sx={{
                        flex: 1,
                        overflow: 'auto',
                        p: 3,
                        backgroundImage: `url(${BackgroundImg})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    {children}
                </Box>
                <Box
                    sx={{
                        width: '100%',
                        background: 'linear-gradient(to bottom, #111010, #0a0a0a)',
                        borderTop: '3px solid #d4a04a',
                        py: 1,
                        px: 1,
                        mt: 'auto',
                        position: 'relative',
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            height: '1px',
                            background: 'linear-gradient(90deg, transparent, #d4a04a, transparent)'
                        }
                    }}
                >
                    <Box sx={{ maxWidth: '1200px', mx: 'auto', textAlign: 'center' }}>
                        <Typography
                            variant="h5"
                            sx={{
                                color: '#d4a04a',
                                fontFamily: "'Playfair Display', serif",
                                mb: 0.5,
                                letterSpacing: '2px'
                            }}
                        >
                            BOOKSTORE
                        </Typography>
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
};

export default FullScreenModal;