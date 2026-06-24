import React, { useState } from 'react';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import LoginIcon from '@mui/icons-material/Login';
import NavBar from './AppBar';
import { Link } from "react-router-dom";
import {
    Grid,
    Paper,
    Box,
    Typography,
    TextField,
    Button,
    Alert
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { api } from '../services/api';
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";
import Snackbar from "./CustomizedSnackbar";

const BackgroundImg = require('../images/LoginBackground.jpg');

const Item = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(4),
    textAlign: 'center',
    borderRadius: 20,
}));

function LoginPage() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [touched, setTouched] = useState({});
    const [snackbarMessage, setsnackbarMessage] = useState();
    const [snackbarVariant, setsnackbarVariant] = useState();
    const [snackbarTrigger, setsnackbarTrigger] = useState();

    const navigate = useNavigate();
    const { login } = useAuth();

    const onSnackbarClose = () => {
        setsnackbarTrigger(false);
    };

    const triggerSnackbar = (message, variant) => {
        setsnackbarMessage(message);
        setsnackbarVariant(variant);
        setsnackbarTrigger(true);
    };


    // Validation functions
    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) return 'Email is required';
        if (!emailRegex.test(email)) return 'Please enter a valid email address';
        return '';
    };

    const validatePassword = (password) => {
        if (!password) return 'Password is required';
        if (password.length < 6) return 'Password must be at least 6 characters';
        return '';
    };

    const getFieldError = (field) => {
        if (!touched[field]) return '';
        switch (field) {
            case 'email':
                return validateEmail(email);
            case 'password':
                return validatePassword(password);
            default:
                return '';
        }
    };

    const handleBlur = (field) => () => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };

    const isFormValid = () => {
        return validateEmail(email) === '' && validatePassword(password) === '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setTouched({ email: true, password: true });

        if (!isFormValid()) {
            setError('Please fix the errors above');
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await api.auth.login({ email, password });

            if (response.status === "success") {
                login(response.data.user, response.data.token);

                if (response.data.user.role === 'ADMIN') {
                    navigate('/admin-dashboard');
                } else if (response.data.user.role === 'LIBRARIAN') {
                    navigate('/librarian-dashboard');
                } else {
                    navigate('/user-dash');
                }
            } else {
                console.log(response)
                triggerSnackbar(response?.message + ". Please check your credentials before submitting", "error");
            }
        } catch (err) {
            triggerSnackbar("Network error. Please try again.", "error");
        } finally {
            setLoading(false);
        }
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
                        >
                            <LoginIcon sx={{ fontSize: 32, color: '#1976d2' }} />

                            <Typography variant="h4" fontWeight="bold">
                                Login
                            </Typography>
                        </Box>

                        {error && (
                            <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                                {error}
                            </Alert>
                        )}

                        <TextField
                            fullWidth
                            placeholder='Email'
                            name="email"
                            variant="outlined"
                            margin="normal"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onBlur={handleBlur('email')}
                            error={!!getFieldError('email')}
                            helperText={getFieldError('email')}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '10px',
                                },
                            }}
                        />

                        <TextField
                            fullWidth
                            placeholder="Password"
                            name="password"
                            type="password"
                            margin="normal"
                            variant='outlined'
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onBlur={handleBlur('password')}
                            error={!!getFieldError('password')}
                            helperText={getFieldError('password')}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '10px',
                                },
                            }}
                        />

                        <Grid
                            container
                            alignItems="center"
                            justifyContent="space-between"
                            sx={{ mt: 1 }}
                        >

                            <FormControlLabel
                                control={<Checkbox size="small" />}
                                label={
                                    <Typography variant="body2">
                                        Remember me
                                    </Typography>
                                }
                            />

                            <Typography
                                variant="body2"
                                component={Link}
                                to="/forgotpassword"
                                sx={{
                                    color: '#1976d2',
                                    cursor: 'pointer',
                                    fontWeight: 500,
                                    textDecoration: 'none'
                                }}
                            >
                                Forgot Password?
                            </Typography>
                        </Grid>

                        <Button
                            fullWidth
                            variant="contained"
                            sx={{
                                mt: 2,
                                borderRadius: 5,
                                padding: 2,
                                backgroundColor: '#de9d12',
                            }}
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? 'Logging in...' : 'Login'}
                        </Button>

                        <Typography
                            variant="body2"
                            sx={{
                                mt: 2,
                                textAlign: 'center'
                            }}
                        >
                            Don't have an account?{' '}
                            <Link
                                to="/register"
                                style={{
                                    color: '#1976d2',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    textDecoration: 'none'
                                }}
                            >
                                Sign Up
                            </Link>
                        </Typography>

                    </Item>
                </Grid>
            </Grid>
            <Snackbar
                message={snackbarMessage}
                open={snackbarTrigger}
                variant={snackbarVariant}
                onClose={onSnackbarClose}
                autoHideDuration={5000}
            />
        </Box>
    );
}

export default LoginPage;