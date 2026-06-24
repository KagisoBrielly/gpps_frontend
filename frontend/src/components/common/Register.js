import React, { useState } from 'react';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormControl from '@mui/material/FormControl';
import RadioGroup from '@mui/material/RadioGroup';
import Radio from '@mui/material/Radio';
import Checkbox from '@mui/material/Checkbox';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { Link } from "react-router-dom";
import NavBar from './AppBar';
import {
    Grid,
    Paper,
    Box,
    Typography,
    TextField,
    Button,
    MenuItem,
    Select,
    InputLabel
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { api } from '../services/api';
import { useNavigate } from "react-router-dom";
import Snackbar from "./CustomizedSnackbar";
import SuccessfulRegModal from '../common/SuccessfulRegModal';

const BackgroundImg = require('../images/LoginBackground.jpg');

const Item = styled(Paper)(({ theme }) => ({
    padding: theme.spacing(4),
    textAlign: 'center',
    borderRadius: 20,
}));

const textFieldStyle = {
    '& .MuiOutlinedInput-root': {
        borderRadius: '10px',
    },
};

// ID Type options
const CITIZEN_ID_TYPES = [
    { value: 'NATIONAL_ID', label: 'National ID/Omang' },
];

const NON_CITIZEN_ID_TYPES = [
    { value: 'PASSPORT', label: 'Passport Number' },
    { value: 'RESIDENCE_PERMIT', label: 'National ID Number' }
];

function RegisterPage() {
    const [userType, setUserType] = useState('CITIZEN'); // 'CITIZEN' or 'NON_CITIZEN'
    const [form, setForm] = useState({
        idType: 'NATIONAL_ID',
        idNumber: '',
        idExpiry: '',
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        countryOfOrigin: '',
        termsAccepted: false
    });
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [snackbarMessage, setsnackbarMessage] = useState();
    const [snackbarVariant, setsnackbarVariant] = useState();
    const [snackbarTrigger, setsnackbarTrigger] = useState();
    const [modalOpen, setModalOpen] = useState(false);

    // Function to open modal
    const handleOpenModal = () => {
        setModalOpen(true);
    };

    // Function to close modal
    const handleCloseModal = () => {
        setModalOpen(false);
    };

    const onSnackbarClose = () => {
        setsnackbarTrigger(false);
    };

    const triggerSnackbar = (message, variant) => {
        setsnackbarMessage(message);
        setsnackbarVariant(variant);
        setsnackbarTrigger(true);
    };

    // Validation functions
    const validateIdNumber = (idNumber, userType, idType) => {
        if (!idNumber) return 'ID Number is required';

        if (userType === 'CITIZEN') {
            // Citizen: Strictly 9 numeric digits
            const citizenIdRegex = /^\d{9}$/;
            if (!citizenIdRegex.test(idNumber)) {
                return 'ID Number must be exactly 9 numeric digits (e.g., 123456789)';
            }
        } else {
            // Non-citizen: Passport number format
            const passportRegex = /^[A-Z0-9]{6,12}$/i;
            if (!passportRegex.test(idNumber)) {
                return 'Passport number must be 6-12 alphanumeric characters';
            }
        }
        return '';
    };

    const validateIdExpiry = (idExpiry) => {
        if (!idExpiry) return 'ID Expiry date is required';
        const expiryDate = new Date(idExpiry);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (expiryDate < today) return 'ID expiry date must be in the future';
        return '';
    };

    const validateFirstName = (firstName) => {
        if (!firstName) return 'First name is required';
        if (firstName.length < 2) return 'First name must be at least 2 characters';
        if (!/^[A-Za-z\s\-']+$/.test(firstName)) return 'First name can only contain letters, spaces, hyphens, and apostrophes';
        return '';
    };

    const validateLastName = (lastName) => {
        if (!lastName) return 'Last name is required';
        if (lastName.length < 2) return 'Last name must be at least 2 characters';
        if (!/^[A-Za-z\s\-']+$/.test(lastName)) return 'Last name can only contain letters, spaces, hyphens, and apostrophes';
        return '';
    };

    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) return 'Email is required';
        if (!emailRegex.test(email)) return 'Please enter a valid email address';
        return '';
    };

    const validatePassword = (password) => {
        if (!password) return 'Password is required';
        if (password.length < 8) return 'Password must be at least 8 characters';
        if (!/(?=.*[a-z])/.test(password)) return 'Password must contain at least one lowercase letter';
        if (!/(?=.*[A-Z])/.test(password)) return 'Password must contain at least one uppercase letter';
        if (!/(?=.*\d)/.test(password)) return 'Password must contain at least one number';
        return '';
    };

    const validateCountryOfOrigin = (country, userType) => {
        if (userType === 'NON_CITIZEN' && !country) {
            return 'Country of origin is required for non-citizens';
        }
        return '';
    };

    const validateTerms = (termsAccepted) => {
        if (!termsAccepted) return 'You must accept the Terms and Conditions';
        return '';
    };

    // Get field error
    const getFieldError = (field) => {
        if (!touched[field]) return '';
        switch (field) {
            case 'idNumber':
                return validateIdNumber(form.idNumber, userType, form.idType);
            case 'idExpiry':
                return validateIdExpiry(form.idExpiry);
            case 'firstName':
                return validateFirstName(form.firstName);
            case 'lastName':
                return validateLastName(form.lastName);
            case 'email':
                return validateEmail(form.email);
            case 'password':
                return validatePassword(form.password);
            case 'countryOfOrigin':
                return validateCountryOfOrigin(form.countryOfOrigin, userType);
            case 'termsAccepted':
                return validateTerms(form.termsAccepted);
            default:
                return '';
        }
    };

    // Handle field blur
    const handleBlur = (field) => () => {
        setTouched(prev => ({ ...prev, [field]: true }));
    };

    // Handle user type change (Citizen / Non-Citizen)
    const handleUserTypeChange = (event) => {
        const newUserType = event.target.value;
        setUserType(newUserType);

        // Reset ID-related fields when switching user type
        setForm(prev => ({
            ...prev,
            idNumber: '',
            idType: newUserType === 'CITIZEN' ? 'NATIONAL_ID' : 'PASSPORT',
            countryOfOrigin: ''
        }));

        // Clear related errors
        setTouched(prev => ({ ...prev, idNumber: false, countryOfOrigin: false }));
        setErrors(prev => ({ ...prev, idNumber: '', countryOfOrigin: '' }));
    };

    // Handle input changes
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear field error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }

        // Clear server error when user starts typing
        if (serverError) setServerError('');
    };

    // Check if form is valid
    const isFormValid = () => {
        const newErrors = {
            idNumber: validateIdNumber(form.idNumber, userType, form.idType),
            idExpiry: validateIdExpiry(form.idExpiry),
            firstName: validateFirstName(form.firstName),
            lastName: validateLastName(form.lastName),
            email: validateEmail(form.email),
            password: validatePassword(form.password),
            termsAccepted: validateTerms(form.termsAccepted)
        };

        if (userType === 'NON_CITIZEN') {
            newErrors.countryOfOrigin = validateCountryOfOrigin(form.countryOfOrigin, userType);
        }

        setErrors(newErrors);
        return !Object.values(newErrors).some(error => error !== '');
    };

    // Get available ID types based on user type
    const getIdTypes = () => {
        return userType === 'CITIZEN' ? CITIZEN_ID_TYPES : NON_CITIZEN_ID_TYPES;
    };

    // Get ID field label
    const getIdFieldLabel = () => {
        if (userType === 'CITIZEN') {
            return 'ID Number (9 digits)';
        }
        return 'Passport Number';
    };

    // Get ID field placeholder
    const getIdFieldPlaceholder = () => {
        if (userType === 'CITIZEN') {
            return '123456789';
        }
        return 'e.g., AA1234567';
    };

    // Handle form submission
    const handleSubmit = async () => {
        // Mark all fields as touched
        const touchedFields = {
            idNumber: true,
            idExpiry: true,
            firstName: true,
            lastName: true,
            email: true,
            password: true,
            termsAccepted: true
        };

        if (userType === 'NON_CITIZEN') {
            touchedFields.countryOfOrigin = true;
        }

        setTouched(touchedFields);

        // Validate form before submission
        if (!isFormValid()) {
            return;
        }

        setLoading(true);
        setServerError('');

        console.log("Enter try catch");

        try {
            // Prepare data for API
            const submitData = {
                userType,
                idType: form.idType,
                idNumber: form.idNumber,
                idExpiry: form.idExpiry,
                firstName: form.firstName,
                lastName: form.lastName,
                email: form.email,
                password: form.password,
                termsAccepted: form.termsAccepted
            };

            // Add country of origin for non-citizens
            if (userType === 'NON_CITIZEN') {
                submitData.countryOfOrigin = form.countryOfOrigin;
            }

            console.log(submitData);
            const response = await api.auth.register(submitData);
            console.log(response);

            if (response.status == "success" || response.data.token) {
                // Registration successful, redirect to login
                setLoading(true);
                handleOpenModal();
                setLoading(false);
            } else {
                triggerSnackbar(response.message || "Registration failed", "error");
            }
        } catch (err) {
            triggerSnackbar("Registration error:", err);
            setServerError(err.response?.data?.message || "Network error. Please try again.");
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
                    pt: 10,
                    pb: 4,
                    backgroundImage: `url(${BackgroundImg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <Grid item xs={11} sm={8} md={5}>
                    <Item elevation={10}>
                        <Box
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                        >
                            <PersonAddIcon sx={{ fontSize: 32, color: '#0079f3' }} />
                            <Typography style={{ padding: '20px' }} variant="h4" fontWeight="bold">
                                Register
                            </Typography>
                        </Box>

                        {serverError && (
                            <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
                                {serverError}
                            </Alert>
                        )}

                        {/* Citizen / Non-Citizen Selection */}
                        <FormControl component="fieldset"
                            sx={{ mb: 3, width: '100%' }}>
                            <RadioGroup
                                row
                                value={userType}
                                onChange={handleUserTypeChange}
                                sx={{ justifyContent: 'center' }}
                            >
                                <FormControlLabel
                                    value="CITIZEN"
                                    control={<Radio sx={{ color: '#d4a04a' }} />}
                                    label="Botswana Citizen"
                                />
                                <FormControlLabel
                                    value="NON_CITIZEN"
                                    control={<Radio sx={{ color: '#d4a04a' }} />}
                                    label="Non-Citizen"
                                />
                            </RadioGroup>
                        </FormControl>

                        <Grid container spacing={2}>
                            {/* ID Type Selection */}
                            <Grid item xs={12} sm={6} sx={{ mb: 1 }}>
                                <FormControl fullWidth>
                                    <InputLabel sx={{ color: '#9a9088' }}>{userType === 'CITIZEN' ? 'ID Type' : 'Document Type'}</InputLabel>
                                    <Select
                                        name="idType"
                                        value={form.idType}
                                        onChange={handleChange}
                                        label={userType === 'CITIZEN' ? 'ID Type' : 'Document Type'}
                                        sx={{
                                            borderRadius: '10px',
                                            color: '#000000',
                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#332f2b' },
                                            '& .MuiSvgIcon-root': { color: '#9a9088' }
                                        }}
                                    >
                                        {getIdTypes().map(type => (
                                            <MenuItem key={type.value} value={type.value}>
                                                {type.label}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>

                            {/* ID Number / Passport Number */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    placeholder={getIdFieldPlaceholder()}
                                    label={getIdFieldLabel()}
                                    name="idNumber"
                                    value={form.idNumber}
                                    onChange={handleChange}
                                    onBlur={handleBlur('idNumber')}
                                    error={!!getFieldError('idNumber')}
                                    helperText={getFieldError('idNumber')}
                                    sx={textFieldStyle}
                                />
                            </Grid>
                        </Grid>

                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            {/* ID Expiry */}
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    type="date"
                                    name="idExpiry"
                                    value={form.idExpiry}
                                    onChange={handleChange}
                                    onBlur={handleBlur('idExpiry')}
                                    error={!!getFieldError('idExpiry')}
                                    helperText={getFieldError('idExpiry')}
                                    InputLabelProps={{ shrink: true }}
                                    label="Document Expiry Date"
                                    sx={textFieldStyle}
                                />
                            </Grid>

                            {/* Country of Origin (only for non-citizens) */}
                            {userType === 'NON_CITIZEN' && (
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        placeholder="e.g., South Africa, Zimbabwe, United Kingdom"
                                        label="Country of Origin"
                                        name="countryOfOrigin"
                                        value={form.countryOfOrigin}
                                        onChange={handleChange}
                                        onBlur={handleBlur('countryOfOrigin')}
                                        error={!!getFieldError('countryOfOrigin')}
                                        helperText={getFieldError('countryOfOrigin')}
                                        sx={textFieldStyle}
                                    />
                                </Grid>
                            )}
                        </Grid>

                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    placeholder="First Name"
                                    name="firstName"
                                    value={form.firstName}
                                    onChange={handleChange}
                                    onBlur={handleBlur('firstName')}
                                    error={!!getFieldError('firstName')}
                                    helperText={getFieldError('firstName')}
                                    sx={textFieldStyle}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    placeholder="Last Name"
                                    name="lastName"
                                    value={form.lastName}
                                    onChange={handleChange}
                                    onBlur={handleBlur('lastName')}
                                    error={!!getFieldError('lastName')}
                                    helperText={getFieldError('lastName')}
                                    sx={textFieldStyle}
                                />
                            </Grid>
                        </Grid>

                        <Grid item xs={12} sx={{ mt: 1 }}>
                            <TextField
                                fullWidth
                                label="Email"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                onBlur={handleBlur('email')}
                                error={!!getFieldError('email')}
                                helperText={getFieldError('email')}
                                sx={textFieldStyle}
                            />
                        </Grid>

                        <Grid item xs={12} sx={{ mt: 1 }}>
                            <TextField
                                fullWidth
                                label="Password"
                                type="password"
                                name="password"
                                value={form.password}
                                onChange={handleChange}
                                onBlur={handleBlur('password')}
                                error={!!getFieldError('password')}
                                helperText={getFieldError('password')}
                                sx={textFieldStyle}
                            />
                        </Grid>

                        <Box sx={{ mt: 2, textAlign: 'left' }}>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        name="termsAccepted"
                                        checked={form.termsAccepted}
                                        onChange={handleChange}
                                        onBlur={handleBlur('termsAccepted')}
                                        sx={{ color: '#d4a04a' }}
                                    />
                                }
                                label={
                                    <Typography variant="body2">
                                        I agree to the{' '}
                                        <span
                                            style={{
                                                color: '#1976d2',
                                                cursor: 'pointer',
                                                fontWeight: 500
                                            }}
                                            onClick={() => console.log('Open Terms')}
                                        >
                                            Terms and Conditions
                                        </span>
                                    </Typography>
                                }
                            />
                            {touched.termsAccepted && getFieldError('termsAccepted') && (
                                <Typography variant="caption" color="error" sx={{ ml: 2 }}>
                                    {getFieldError('termsAccepted')}
                                </Typography>
                            )}
                        </Box>

                        <Button
                            fullWidth
                            variant="contained"
                            sx={{
                                mt: 3,
                                borderRadius: 5,
                                padding: 2,
                                backgroundColor: '#de9d12',
                                '&:hover': {
                                    backgroundColor: '#c48a0a'
                                },
                                '&.Mui-disabled': {
                                    backgroundColor: '#9a9088'
                                }
                            }}
                            onClick={handleSubmit}
                            disabled={loading}
                        >
                            {loading ? <CircularProgress size={24} sx={{ color: '#111' }} /> : 'Register'}
                        </Button>

                        {/* Back to login */}
                        <Typography
                            variant="body2"
                            sx={{
                                mt: 2,
                                textAlign: 'center'
                            }}
                        >
                            Already have an account?{' '}
                            <Link
                                to="/login"
                                style={{
                                    color: '#1976d2',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    textDecoration: 'none'
                                }}
                            >
                                Login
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
            <SuccessfulRegModal
                open={modalOpen}
                onClose={handleCloseModal}
            />
        </Box>
    );
}

export default RegisterPage;