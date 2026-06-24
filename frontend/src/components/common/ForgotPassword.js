import React, { useState } from 'react';
import { styled } from '@mui/material/styles';
import LockResetIcon from '@mui/icons-material/LockReset';
import NavBar from './AppBar';
import { Link } from "react-router-dom";
import {
    Grid,
    Paper,
    Box,
    Typography,
    TextField,
    Button

} from '@mui/material';
const BackgroundImg = require('../images/LoginBackground.jpg');

const Item = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(4),
    textAlign: 'center',
    borderRadius: 20,
}));

function ForgotPassword() {
    const [email, setEmail] = useState('');

    const handleSubmit = () => {
        console.log("Reset link sent to:", email);
        // later: call your backend API here
    };

    return (
        <Box flexGrow={1}>
             <NavBar />
            <Grid
                container
                justifyContent="center"
                alignItems="center"
                sx={{
                    minHeight: '100vh',
                    backgroundImage: `url(${BackgroundImg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
               
                <Grid item xs={11} sm={8} md={4}>
                    <Item elevation={10}>
                        <Box
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            gap={1}
                            mb={1}
                        ></Box>

                        <Box
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            gap={1}
                            mb={1}
                        >
                            <LockResetIcon sx={{ fontSize: 32, color: '#1976d2' }} />
                            <Typography variant="h5" fontWeight="bold">
                                Forgot Password
                            </Typography>
                        </Box>

                        <TextField 
                            fullWidth
                            label="Email" 
                           
                            placeholder=" Enter your email/Phone Number"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            margin="normal"
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '10px',
                                },
                            }}
                        />

                        <Button
                            fullWidth
                            variant="contained"
                            sx={{
                                mt: 2,
                                borderRadius: 5,
                                padding: 2,
                                backgroundColor: '#129dde',
                            }}
                            onClick={handleSubmit}
                        >
                            Submit
                        </Button>

                        <Typography
                            variant="body2"
                            component={Link}
                            to="/Login"
                            sx={{
                           
                                mt: 4,
                                display: 'block',
                                color: '#1976d2',
                                cursor: 'pointer',
                                fontWeight: 500,
                                textDecoration: 'none'
                            }}
                        >
                              ← Back to Login
                        </Typography>
                    </Item>
                </Grid>
            </Grid>
        </Box>
    );
}

export default ForgotPassword;