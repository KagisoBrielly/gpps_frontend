import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import Button from '@mui/material/Button';
import { useNavigate } from "react-router-dom";

const BackgroundImg = require('../images/bgWhite.jpg');

const SuccessfulRegModal = ({
    open,
    onClose,
    title,
    children,
    showCloseButton = true,
    maxWidth = '30%',
    maxHeight = '50%'
}) => {

    const navigate = useNavigate();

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
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '40vw',
                    height: '40vh',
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
                        justifyContent: 'center',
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
                        Registration Successful
                    </Typography>
                </Box>

                <Box
                    sx={{
                        flex: 1,
                        overflow: 'auto',
                        p: 3,
                        backgroundImage: `url(${BackgroundImg})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                >
                    <Typography
                        id="modal-title"
                        variant="h6"
                        component="h2"
                        sx={{
                            color: '#0e0e0e',
                            fontFamily: 'sans-serif',
                            fontSize: { xs: '0.75rem', sm: '1rem', md: '1.25rem' },
                            textAlign: 'center',
                        }}
                    >
                        Registration successful! Proceed to the login page.
                    </Typography>
                </Box>
                <Button
                    onClick={() => {
                        onClose();
                        navigate('/login');
                    }}
                    variant="contained"
                    size='small'
                    sx={{


                        padding: 2,
                        backgroundColor: '#de9d12',
                        color: '#ffffff',
                        '&:hover': {
                            backgroundColor: '#0b5882',
                            
                        }
                    }}
                >
                    Proceed to Login
                </Button>

            </Box>
        </Modal>
    );
};

export default SuccessfulRegModal;