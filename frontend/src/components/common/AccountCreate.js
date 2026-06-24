import React, { useState } from 'react';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import USERICON from '../images/user_7718888.png';
import OrderTracking from '../images/delivery.png';
import FastDelivery from '../images/fast.png';
import SecurePay from '../images/secure-payment.png'
import Button from '@mui/material/Button';

const BackgroundImg = require('../images/banner3.png');


const Item = styled(Paper)(({ theme }) => ({
    paddingLeft: 0,

}));

function AccountCreate() {
    const [isHovered, setIsHovered] = useState(null);
    const handleMouseLeave = () => {
        setIsHovered(false);
    };
    return (
        <Box flexGrow={1} id='create-account'>
            <Grid container spacing={2}
                sx={{
                    backgroundImage: `url(${BackgroundImg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                    backgroundAttachment: 'scroll',
                    position: 'relative',
                    width: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    display: 'flex',
                    '&::before': {
                        content: '""',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: '#95c4ea',
                        zIndex: 1
                    }

                }}>
                <Grid item sx={{ width: '70%' }}>
                    <Grid
                        container
                        spacing={2}
                        rowSpacing={4}
                        columns={{ xs: 3, sm: 8, md: 12 }}
                        sx={{
                            paddingLeft: { xs: 1, sm: 4 },
                            flexGrow: 1,
                            alignItems: 'center',
                            width: '100%',
                            marginTop: 5,
                            paddingBottom: 8,

                        }}

                    >
                        <Grid
                            item
                            xs={12}
                            sm={6}
                            md={3}
                            sx={{
                                justifyContent: 'center',
                                alignItems: 'center',
                                display: 'flex',
                                width: '100%',

                            }}
                        >
                            <Item
                                elevation={20}
                                sx={{
                                    height: 'auto',
                                    minHeight: '550px',
                                    width: '100%',
                                    maxWidth: '1200px',
                                    borderTopLeftRadius: 30,
                                    borderTopRightRadius: 30,
                                    borderBottomLeftRadius: 30,
                                    borderBottomRightRadius: 30,
                                    marginRight: { xs: 0, md: 5 },
                                    border: '2px solid #5e7f9f',
                                    padding: { xs: 2, sm: 3, md: 4 },
                                    transition: 'transform 0.2s',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        border: '2px solid #dba92b'
                                    }

                                }}>
                                <img src={USERICON} alt='Create Account' width={100} height={100} style={{ marginTop: 20 }} />
                                <h1 sx={{ fontFamily: 'roboto', fontWeight: 'bold', paddingTop: 4 }}>
                                    Shop Your Way
                                </h1>
                                <Typography style={{ fontFamily: 'Sans-serif', fontSize: 14, fontWeight: 'regular', paddingTop: 1, px: { xs: 2, md: 4 } }}>
                                    Enjoy flexible shopping options. Create an account for faster checkout and order tracking or continue browsing.
                                </Typography>

                                <Grid
                                    container
                                    spacing={2}
                                    sx={{
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        display: 'flex',
                                        mt: 2,
                                        px: { xs: 1, md: 2 }
                                    }}
                                >
                                    {/* Checkout Card */}
                                    <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
                                        <Item
                                            elevation={20}
                                            sx={{
                                                height: '80px',
                                                width: '100%',
                                                maxWidth: '220px',
                                                minWidth: '180px',
                                                borderTopLeftRadius: 20,
                                                borderTopRightRadius: 20,
                                                borderBottomLeftRadius: 20,
                                                borderBottomRightRadius: 20,
                                                marginRight: { xs: 0, sm: 1, md: 5 },
                                                marginTop: 3,
                                                border: '2px solid #5e7f9f',
                                                transition: 'transform 0.2s',
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    border: '2px solid #dba92b'
                                                }
                                            }}>
                                            <Grid display='flex' sx={{ margin: 1, height: '20px' }}>
                                                <img src={FastDelivery} alt='checkout quickly' width={50} height={50} style={{ marginRight: 5 }} />
                                                <Typography style={{ fontSize: 16, fontWeight: 'bold' }}>
                                                    Quick Checkout
                                                </Typography>
                                            </Grid>
                                            <Grid display='block'>
                                                <Typography sx={{ fontSize: 10, marginLeft: 5, paddingLeft: 2, paddingRight: 2 }}>
                                                    Instant checkout without a hassle
                                                </Typography>
                                            </Grid>
                                        </Item>
                                    </Grid>

                                    {/* Secure Payments Card */}
                                    <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
                                        <Item
                                            elevation={20}
                                            sx={{
                                                height: '80px',
                                                width: '100%',
                                                maxWidth: '220px',
                                                minWidth: '180px',
                                                borderTopLeftRadius: 20,
                                                borderTopRightRadius: 20,
                                                borderBottomLeftRadius: 20,
                                                borderBottomRightRadius: 20,
                                                marginRight: { xs: 0, sm: 1, md: 5 },
                                                marginTop: 3,
                                                border: '2px solid #5e7f9f',
                                                transition: 'transform 0.2s',
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    border: '2px solid #dba92b'
                                                }
                                            }}>
                                            <Grid display='flex' sx={{ margin: 1, height: '20px' }}>
                                                <img src={SecurePay} alt='SecurePay' width={50} height={50} style={{ marginRight: 5 }} />
                                                <Typography style={{ fontSize: 16, fontWeight: 'bold' }}>
                                                    Secure payments
                                                </Typography>
                                            </Grid>
                                            <Grid display='block'>
                                                <Typography sx={{ fontSize: 10, marginLeft: 6 }}>
                                                    Your transactions are always protected
                                                </Typography>
                                            </Grid>
                                        </Item>
                                    </Grid>

                                    {/* Order Tracking Card */}
                                    <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
                                        <Item
                                            elevation={20}
                                            sx={{
                                                height: '80px',
                                                width: '100%',
                                                maxWidth: '220px',
                                                minWidth: '180px',
                                                borderTopLeftRadius: 20,
                                                borderTopRightRadius: 20,
                                                borderBottomLeftRadius: 20,
                                                borderBottomRightRadius: 20,
                                                marginRight: { xs: 0, sm: 1, md: 1 },
                                                marginTop: 3,
                                                border: '2px solid #5e7f9f',
                                                transition: 'transform 0.2s',
                                                '&:hover': {
                                                    transform: 'translateY(-4px)',
                                                    border: '2px solid #dba92b'
                                                }
                                            }}>
                                            <Grid display='flex' sx={{ margin: 1, height: '20px' }}>
                                                <img src={OrderTracking} alt='OrderTraching' width={50} height={50} style={{ marginRight: 5 }} />
                                                <Typography sx={{ fontSize: 16, fontWeight: 'bold' }}>
                                                    Order Tracking
                                                </Typography>
                                            </Grid>
                                            <Grid display='block'>
                                                <Typography sx={{ fontSize: 10, marginLeft: 5, paddingLeft: 2, paddingRight: 2 }}>
                                                    Track your orders an account
                                                </Typography>
                                            </Grid>
                                        </Item>
                                    </Grid>
                                </Grid>

                                <Button
                                    variant='outlined'
                                    size='large'
                                    onClick={() => {
                                        window.location.href = "/register"
                                    }}
                                    sx={{
                                        color: isHovered === 'Create Account' ? '#e8ac14 ' : '#f8f8f8',
                                        backgroundColor: "#000000",
                                        borderRadius: 10,
                                        marginTop: 5,
                                        mb: 4,
                                        width: { xs: '90%', sm: 'auto' }
                                    }}
                                    onMouseEnter={() => { setIsHovered('Create Account') }}
                                    onMouseLeave={handleMouseLeave}
                                >
                                    Create Account
                                </Button>
                            </Item>
                        </Grid>
                    </Grid>
                </Grid>
            </Grid>
        </Box>
    );
}

export default AccountCreate;