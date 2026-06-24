import React, { useState, useEffect } from "react";
import { Box, Typography, Grid, Paper, Divider, Button, MenuItem, Menu }
    from "@mui/material";
import { useNavigate } from "react-router-dom";
import { Backdrop } from "@mui/material";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import Categories from '../common/Categories';
import Footer from '../common/Footer';
import ResponsiveAppBar from "../common/AppBar";
import { useAuth } from "../AuthContext";
import Snackbar from "../common/CustomizedSnackbar";
import { api } from '../services/api';
import { inventoryApi } from '../services/inventoryApi';

function UserDash() {
    const navigate = useNavigate();
    const [snackbarMessage, setsnackbarMessage] = useState();
    const [snackbarVariant, setsnackbarVariant] = useState();
    const [snackbarTrigger, setsnackbarTrigger] = useState()
    
    // State for user data
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [latestPublications, setLatestPublications] = useState([]);

    // 🔔 State
    const [expanded, setExpanded] = useState(false);
    const [notifications, setNotifications] = useState([
        "Your order has been shipped 📦",
        "Your package has been delivered ✅",
    ]);
    const extraNotifications = [
        "Payment confirmed 💳",
        "New Government Gazette uploaded 📰",
        "Order #GPPS1024 is out for delivery 🚚",
        "New book added: Education Report 2025 📚",
    ];
    const displayedNotifications = expanded
        ? [...notifications, ...extraNotifications]
        : notifications;


    // 🔔 Function to triggerSnackbar
    const triggerSnackbar = (message, variant) => {
        setsnackbarMessage(message);
        setsnackbarVariant(variant);
        setsnackbarTrigger(true);
    };

    const onSnackbarClose = () => {
        setsnackbarTrigger(false);
    };

    useEffect(() => {
        const loadUserData = () => {
            try {
                const userData = localStorage.getItem('user');
                const token = localStorage.getItem('token');
                
                console.log('UserData from localStorage:', userData);
                console.log('Token exists:', !!token);
                
                if (userData && token) {
                    setUser(JSON.parse(userData));
                } else {
                    console.log('No user data found, redirecting to login');
                    navigate('/login', { replace: true });
                }
            } catch (error) {
                console.error('Error loading user data:', error);
                navigate('/login', { replace: true });
            } finally {
                setLoading(false);
            }
        };
        
        const fetchLatest = async () => {
            try {
                const response = await inventoryApi.getInventory({ limit: 3 });
                if (response.status === 'success') {
                    setLatestPublications(response.data);
                }
            } catch (err) {
                console.error("Failed to fetch latest publications", err);
            }
        };

        loadUserData();
        fetchLatest();
    }, [navigate]);

    const handleSignOut = async () => {
        try {

            let response = await api.auth.logout();
            console.log("logging out..");
            
            if (response?.status === "success") {
                localStorage.removeItem("user");
                localStorage.removeItem("token");
                navigate("/", { replace: true, state: { 
                    snackbarMessage: response?.message,
                    snackbarVariant: "success",
                    from: "/user-dash"
                } });
            } else {
                triggerSnackbar(response?.message || "Error logging out", "error")
            }
            
            
            
        } catch (error) {
            console.error('Error logging out:', error);
            triggerSnackbar(error?.message || "Error logging out", "error")
        }
    };

    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <Typography>Loading...</Typography>
            </Box>
        );
    }


    if (!user) {
        return null;
    }

    return (
        <Box sx={{ pt: 4, backgroundColor: "#f5f7fa", minHeight: "100vh" }}>
            
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    px: 6,
                }}
            >
                <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                    Welcome, {user.first_name || user.username || 'User'}!
                </Typography>

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                    }}
                >
                    <Box
                        sx={{
                            width: 36,
                            height: 36,
                            borderRadius: "50%",
                            backgroundColor: "#e8f5e9",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                        }}
                        onClick={() => navigate("/cart")}
                    >
                        <ShoppingCartIcon sx={{ fontSize: 29, color: "#f80000" }} />
                    </Box>

                    <Box
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: "50%",
                            backgroundColor: "#e8f5e9",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                        }}
                        onClick={() => navigate("/track")}
                    >
                        <LocalShippingIcon sx={{ fontSize: 29, color: "#0f9d58" }} />
                    </Box>

                    <Box
                        onClick={handleMenuOpen}
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            cursor: "pointer",
                        }}
                    >
                        <AccountCircleIcon sx={{ fontSize: 28, color: "#4285f4" }} />
                        <Typography sx={{ fontSize: 14 }}>Account</Typography>
                    </Box>

                    <Backdrop
                        open={open}
                        onClick={handleMenuClose}
                        sx={{
                            backdropFilter: "blur(6px)",
                            backgroundColor: "rgba(0,0,0,0.2)",
                            zIndex: 1200,
                        }}
                    />
                    <Menu
                        anchorEl={anchorEl}
                        open={open}
                        onClose={handleMenuClose}
                        anchorOrigin={{
                            vertical: "bottom",
                            horizontal: "right",
                        }}
                        transformOrigin={{
                            vertical: "top",
                            horizontal: "right",
                        }}
                        PaperProps={{
                            sx: {
                                ml: 4,
                                mt: 6,
                                padding: 2,
                                borderRadius: 5
                            },
                        }}
                    >
                        <MenuItem onClick={() => { handleMenuClose(); navigate("/profile"); }}>
                            Profile
                        </MenuItem>

                        <MenuItem onClick={() => { handleMenuClose(); navigate("/orders"); }}>
                            My Orders
                        </MenuItem>

                        <MenuItem onClick={() => { handleMenuClose(); navigate("/cart"); }}>
                            Cart
                        </MenuItem>

                        <MenuItem onClick={() => { handleMenuClose(); navigate("/track"); }}>
                            Track Orders
                        </MenuItem>

                        <Divider />

                        <MenuItem onClick={() => { handleMenuClose(); navigate("/settings"); }}>
                            Account Settings
                        </MenuItem>

                        <MenuItem onClick={() => { handleMenuClose(); navigate("/payments"); }}>
                            Payment Methods
                        </MenuItem>

                        <MenuItem onClick={() => { handleMenuClose(); navigate("/addresses"); }}>
                            Addresses
                        </MenuItem>

                        <Divider />

                        <MenuItem onClick={() => { handleMenuClose(); navigate("/help"); }}>
                            Help / Support
                        </MenuItem>

                        <Divider />

                        <MenuItem
                            onClick={handleSignOut}
                            sx={{ color: "red", fontWeight: "bold" }}
                        >
                            Logout
                        </MenuItem>
                    </Menu>
                </Box>
            </Box>

            <Divider sx={{ my: 2, borderColor: "#5e7f9f" }} />

            {/* Rest of your component remains the same */}
            <Grid container spacing={3} justifyContent="center" mt={4}>
                {/* 📚 Latest Publications */}
                <Grid item xs={12} md={4}>
                    <Paper
                        sx={{
                            p: 3,
                            width: 300,
                            height: 280,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            mx: "auto",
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
                        }}
                    >
                        <Box>
                            <Typography variant="h6" fontWeight="bold">Latest Publications</Typography>
                            <Divider sx={{ my: 1 }} />

                            <Box
                                sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 1,
                                    textAlign: "justify",
                                }}
                            >
                                {latestPublications.length > 0 ? (
                                    latestPublications.map((pub) => (
                                        <Typography key={pub.id} sx={{ "&:hover": { color: "#4285f4" }, cursor: 'pointer', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                                            onClick={() => navigate(`/product/${pub.id}`)}
                                        >
                                            {pub.title}
                                        </Typography>
                                    ))
                                ) : (
                                    <Typography sx={{ color: "gray" }}>No publications found</Typography>
                                )}
                            </Box>
                        </Box>

                        <Button
                            fullWidth
                            sx={{
                                backgroundColor: "#1976d2",
                                color: "white",
                                borderRadius: 2,
                                "&:hover": { backgroundColor: "#c98a0f" },
                            }}
                        >
                            See More
                        </Button>
                    </Paper>
                </Grid>

                {/* 🔔 Notifications */}
                <Grid item xs={12} md={4}>
                    <Paper
                        sx={{
                            p: 3,
                            width: 300,
                            height: 280,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            mx: "auto",
                            overflow: "hidden",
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
                        }}
                    >
                        <Box>
                            <Typography variant="h6" fontWeight="bold">
                                Notifications 🔔
                            </Typography>
                            <Divider sx={{ my: 1 }} />
                        </Box>

                        <Box
                            sx={{
                                flexGrow: 1,
                                overflowY: "auto",
                                display: "flex",
                                flexDirection: "column",
                                gap: 1,
                                textAlign: "justify",
                            }}
                        >
                            {displayedNotifications.length === 0 ? (
                                <Typography sx={{ color: "gray" }}>
                                    No notifications
                                </Typography>
                            ) : (
                                displayedNotifications.map((note, index) => (
                                    <Typography
                                        key={index}
                                        sx={{ "&:hover": { color: "#4285f4" } }}
                                    >
                                        {note}
                                    </Typography>
                                ))
                            )}
                        </Box>

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                mt: 1,
                            }}
                        >
                            <Button
                                size="small"
                                variant="text"
                                onClick={() => setNotifications([])}
                                sx={{
                                    color: "#888",
                                    "&:hover": { color: "#d32f2f" },
                                }}
                            >
                                Clear All
                            </Button>

                            <Box
                                onClick={() => setExpanded(!expanded)}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.5,
                                    cursor: "pointer",
                                    color: "#de9d12",
                                    fontWeight: "bold",
                                    "&:hover": { textDecoration: "underline" },
                                }}
                            >
                                <Typography sx={{ fontSize: 14 }}>
                                    {expanded ? "See less" : "See more"}
                                </Typography>

                                <ArrowForwardIosIcon
                                    sx={{
                                        fontSize: 12,
                                        transform: expanded ? "rotate(180deg)" : "none",
                                        transition: "0.2s",
                                    }}
                                />
                            </Box>
                        </Box>
                    </Paper>
                </Grid>

                {/* 💳 Billing Information */}
                <Grid item xs={12} md={4}>
                    <Paper
                        sx={{
                            p: 3,
                            width: 300,
                            height: 280,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            mx: "auto",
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
                        }}
                    >
                        <Box>
                            <Typography variant="h6" fontWeight="bold">
                                Billing Information
                            </Typography>
                            <Divider sx={{ my: 1 }} />

                            <Typography sx={{ fontWeight: "bold", mt: 1 }}>
                                Payment Method
                            </Typography>
                            <Typography sx={{ fontSize: 14, color: "gray" }}>
                                Visa **** 4242
                            </Typography>

                            <Typography sx={{ fontWeight: "bold", mt: 2 }}>
                                Billing Address
                            </Typography>
                            <Typography sx={{ fontSize: 14, color: "gray" }}>
                                Lejara Road, plot 1980
                                <br />
                                Gaborone, Broadhurst Industrial
                                <br />
                                USA
                            </Typography>
                        </Box>
                        <Button
                            fullWidth
                            sx={{
                                backgroundColor: "#1976d2",
                                color: "white",
                                borderRadius: 2,
                                "&:hover": { backgroundColor: "#c98a0f" },
                            }}
                        >
                            Manage Billing
                        </Button>
                    </Paper>
                </Grid>
            </Grid>
            <Grid sx={{ marginTop: 5 }}>
                <Categories />
                <Footer />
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

export default UserDash;