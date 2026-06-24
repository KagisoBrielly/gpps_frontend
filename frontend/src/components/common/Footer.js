import React from 'react';
import {
    Box,
    Grid,
    Typography,
    TextField,
    Button,
    Link,
    Container,
    Divider
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';

const Footer = () => {
    return (
        <Box
            component="footer"
            sx={{
                backgroundColor: '#1a1a1a',
                color: '#ffffff',
                pt: 6,
                pb: 3
            }}
        >
            <Container maxWidth="xl">
                <Grid
                    id="about"
                    container
                    spacing={4}
                    sx={{
                        justifyContent: 'space-between',
                        alignItems: 'flex-start'
                    }}
                >
                    {/* Column 1: Brand/About */}
                    <Grid item xs={12} sm={6} md={2.4}>
                        <Typography
                            variant="h6"
                            style={{
                                fontWeight: 'bold',
                                mb: 2,
                                color: '#ffffff',
                                fontFamily: 'roboto'
                            }}
                        >
                            BookStore
                        </Typography>
                        <Typography
                            variant="body2"
                            style={{
                                mb: 2,
                                lineHeight: 1.6,
                                color: '#cccccc'
                            }}
                        >
                            Your trusted destination for books that guide and educate.
                        </Typography>
                    </Grid>

                    {/* Column 2: Quick Links */}
                    <Grid item xs={12} sm={6} md={2.4}>
                        <Typography
                            variant="h6"
                            style={{
                                fontWeight: 'bold',
                                mb: 2,
                                color: '#f8f8f8'
                            }}
                        >
                            Quick Links
                        </Typography>
                        <Box style={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                Tenders
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                Publications
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                Subscriptions
                            </Link>
                            <Link href="About" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                About Us
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                FAQs
                            </Link>
                        </Box>
                    </Grid>

                    {/* Column 3: Categories */}
                    <Grid item xs={12} sm={6} md={2.4}>
                        <Typography
                            variant="h6"
                            style={{
                                fontWeight: 'bold',
                                mb: 2,
                                color: '#f8f8f8'
                            }}
                        >
                            Categories
                        </Typography>
                        <Box style={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                Publications
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                Reports
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                Policies
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                Law reports
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                Indexes
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                Revision Order
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' } }}>
                                Statute Laws
                            </Link>
                        </Box>
                    </Grid>

                    {/* Column 4: Contact Information */}
                    <Grid item xs={12} sm={6} md={2.4}>
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 'bold',
                                mb: 2,
                                color: '#f8f8f8',
                                alignItems: 'left',
                                justifyContent: "flex-start",
                                display: 'flex'

                            }}
                        >
                            Contact Us
                        </Typography>
                        <Box sx={{ mb: 2, display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                            <Typography variant="body2" sx={{ color: '#f8f8f8' }}>
                                Gaborone Government Bookshop
                            </Typography>
                            <Typography variant="body2" sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                                Finance House, Government Enclave
                            </Typography>
                            <Typography sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                                Plot No. 8843, Khama Crescent
                            </Typography>

                            <Typography sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                                Gaborone, Botswana
                            </Typography>

                        </Box>
                        <Box sx={{ mb: 2, display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                            <Typography variant="body2" style={{ color: '#cccccc' }}>
                                📞 (+267) 3953202 / 3904147
                            </Typography>
                            <Typography variant="body2" style={{ color: '#cccccc' }}>
                                ✉️ gbookshop@gov.bw
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', display: 'block', '&:hover': { color: '#e8ac14' }, fontSize: '0.875rem' }}>
                                Francistown Branch
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', display: 'block', '&:hover': { color: '#e8ac14' }, fontSize: '0.875rem' }}>
                                Serowe Branch
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', display: 'block', '&:hover': { color: '#e8ac14' }, fontSize: '0.875rem' }}>
                                Maun Branch
                            </Link>
                        </Box>
                    </Grid>

                    {/* Column 5: Get in touch form */}
                    <Grid item xs={12} sm={6} md={2.4} sx={{ padding: 1 }}>
                        <Typography
                            variant="h6"
                            sx={{
                                fontWeight: 'bold',
                                mb: 2,
                                color: '#f8f8f8',
                                alignItems: 'left',
                                justifyContent: "flex-start",
                                display: 'flex'
                            }}
                        >
                            Get in touch
                        </Typography>
                        <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <TextField
                                placeholder="Enter your name"
                                variant="outlined"
                                size="small"
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: '#ffffff',
                                        '& fieldset': {
                                            borderColor: '#cccccc'
                                        }
                                    }
                                }}
                            />
                            <TextField
                                placeholder="Enter your email"
                                variant="outlined"
                                size="small"
                                type="email"
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: '#ffffff',
                                        '& fieldset': {
                                            borderColor: '#cccccc'
                                        }
                                    }
                                }}
                            />
                            <TextField
                                placeholder="Enter your inquiry"
                                variant="outlined"
                                size="small"
                                multiline
                                rows={3}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: '#ffffff',
                                        '& fieldset': {
                                            borderColor: '#cccccc'
                                        }
                                    }
                                }}
                            />
                            <Button
                                variant="contained"
                                endIcon={<SendIcon />}
                                sx={{
                                    backgroundColor: '#e8ac14',
                                    color: '#000000',
                                    '&:hover': {
                                        backgroundColor: '#d49c0b'
                                    },
                                    textTransform: 'none'
                                }}
                            >
                                Send Message
                            </Button>
                        </Box>
                    </Grid>
                </Grid>

                {/* Divider and Copyright Section */}
                <Divider sx={{ my: 4, backgroundColor: '#333333' }} />

                <Grid
                    container
                    spacing={2}
                    sx={{
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}
                >
                    <Grid item xs={12} md={6}>
                        <Typography variant="body2" sx={{ color: '#cccccc', textAlign: { xs: 'center', md: 'left' } }}>
                            © 2026 Government Printing & Publishing Services. All rights reserved.
                        </Typography>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Box sx={{ display: 'flex', gap: 3, justifyContent: { xs: 'center', md: 'flex-end' } }}>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' }, fontSize: '0.875rem' }}>
                                Privacy Policy
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' }, fontSize: '0.875rem' }}>
                                Terms of Service
                            </Link>
                            <Link href="#" sx={{ color: '#cccccc', textDecoration: 'none', '&:hover': { color: '#e8ac14' }, fontSize: '0.875rem' }}>
                                Cookie Settings
                            </Link>
                        </Box>
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

export default Footer;