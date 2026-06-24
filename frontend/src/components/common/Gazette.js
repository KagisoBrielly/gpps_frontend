import React, { useState } from 'react';
import {
    Grid,
    Box,
    Typography,
    Button,
    Card,
    CardMedia, Divider,
    Paper,
    CardContent
} from '@mui/material';
import { useNavigate } from "react-router-dom";
import { getByPlaceholderText } from '@testing-library/dom';

function Gazette() {

    const [subscribed, setSubscribed] = useState([]);
    const navigate = useNavigate();

    const handleSubscribeClick = (item) => {
        // optional: store for refresh safety
        localStorage.setItem("selectedItem", JSON.stringify(item));

        navigate("/login", {
            state: {
                from: "/userdashboard",
                item: item
            }
        });
    };

    const publications = [
        {
            id: 1,
            title: "Gazette",
            abstract: "Official government notices, legal updates, and public announcements published regularly.",
            price: "Free",
            cover: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f"
        },

    ];


    const plans = [
        {
            id: "monthly",
            title: "Monthly Plan",
            price: "P50 / month",
            description: "Access Gazette & DailyNews monthly."
        },
        {
            id: "annual",
            title: "Annual Plan",
            price: "P500 / year",
            description: "Best value — save 2 months free."
        }
    ];

    return (
        <Box sx={{ padding: 4 }}>

            {/* ✅ Centered Title */}
            <Typography variant="" gutterBottom align="center">
                 <h1 sx={{ fontFamily: 'roboto', fontWeight: 'bold', paddingTop: 4 }}>
                    📰 Government Gazettes
                    </h1>
               
            </Typography>

            <Typography variant="body1" gutterBottom align="center">
                Official weekly publication containing Government Notices, Acts, Bills, Tender Notices and more.
            </Typography>

            <Grid
                container
                spacing={3}
                justifyContent="center"
                alignItems="center"
                sx={{ mt: 2 }}
            >
                {publications.map((item) => (
                    <Grid item xs={12} sm={6} md={4} key={item.id} >

                        <Card
                            sx={{
                                borderRadius: 3,
                                overflow: "hidden",
                                boxShadow: 4,
                                maxWidth: 350,
                                margin: "0 auto", // ✅ ensures perfect centering

                            }}
                        >
                            <CardMedia
                                component="img"
                                height="180"
                                image={item.cover}
                                alt={item.title}
                            />

                            <CardContent>
                                <Typography variant="h5" gutterBottom>
                                    {item.title}
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                    {item.abstract}
                                </Typography>

                                <Typography sx={{ mt: 1, fontWeight: "bold" }}>
                                    {item.price}
                                </Typography>
                            </CardContent>

                            <Box sx={{ p: 2 }}>
                                <Button
                                    onClick={() => handleSubscribeClick(item)} // ✅ FIXED
                                    fullWidth
                                    variant="contained"
                                    sx={{
                                        borderRadius: 2,
                                        backgroundColor: "#1976d2",
                                        "&:hover": {
                                            backgroundColor: "#145ea8"
                                        }
                                    }}
                                >
                                    Subscribe
                                </Button>
                            </Box>
                        </Card>

                    </Grid>
                ))}

                <Grid item xs={12} md={4} >
                    <Paper
                        sx={{
                            p: 3,
                            width: 300,
                            height: 340,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            mx: "auto",
                            borderRadius: 2,
                            marginRight: { xs: 0, sm: 2, md: 5 },
                            border: '2px solid #5e7f9f',
                            transition: 'transform 0.2s',

                        }}
                    >
                        <Box>
                            <Typography variant="h5" fontWeight="bold" color="Green"> 📅 Annual Subscription Rates</Typography>
                            <Divider sx={{ my: 1, }} />

                            <Box
                                sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 1,
                                    textAlign: "justify",

                                }}
                            >
                                <Paper>
                                    <Paper sx={{ p: 1 }}>
                                        <Typography
                                            variant="h7"
                                            sx={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center"
                                            }}
                                        >
                                            <span>Botswana</span>
                                            <span style={{ color: "red" }}>P700.00</span>
                                        </Typography>
                                    </Paper>
                                </Paper>
                                <Paper>
                                    <Paper sx={{ p: 1 }}>
                                        <Typography
                                            variant="h7"
                                            sx={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                mt: 1,
                                                alignItems: "center"
                                            }}
                                        >
                                            <span>SADC Countries</span>
                                            <span style={{ color: "red" }}>P1,500.00</span>
                                        </Typography>
                                    </Paper>
                                </Paper>
                                <Paper>
                                    <Paper sx={{ p: 1 }}>
                                        <Typography
                                            variant="h7"
                                            sx={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                mt: 1,
                                                alignItems: "center"
                                            }}
                                        >
                                            <span>Rest OF Africa</span>
                                            <span style={{ color: "red" }}>P1500.00</span>
                                        </Typography>
                                    </Paper>
                                </Paper>
                                <Paper>
                                    <Paper sx={{ p: 1 }}>
                                        <Typography
                                            variant="h7"
                                            sx={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                mt: 1,
                                                alignItems: "center"
                                            }}
                                        >
                                            <span>Europe and USA</span>
                                            <span style={{ color: "red" }}>P700.00</span>
                                        </Typography>
                                    </Paper>
                                </Paper>
                            </Box>
                        </Box>

                        <Button
                            fullWidth
                            sx={{
                                backgroundColor: "#1976d2",
                                color: "white",
                                borderRadius: 2,
                                mt: 5,
                                "&:hover": { backgroundColor: "#c98a0f" },
                            }}
                        >
                            See More
                        </Button>
                    </Paper>
                </Grid>



            </Grid>

        </Box>
    );
}

export default Gazette;