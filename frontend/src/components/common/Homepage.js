import React, { useEffect, useRef } from 'react';
import Grid from '@mui/material/Grid';
import AppBar from "./AppBar"
import HeroSection from "./HeroSection"
import Search from "./Search"
import Footer from "./Footer"
import Categories from "./Categories"
import BestSeller from "./BestSeller"
import Subscribers from "./Subscribers"
import AccountCreate from "./AccountCreate"
import { styled } from '@mui/material/styles';
import Paper from '@mui/material/Paper';
import { useLocation, useNavigate } from 'react-router-dom'
import Gazette from './Gazette';
import CategoryTabs from './CategoryTabs';
import Snackbar from "../common/CustomizedSnackbar";
import { useState } from 'react';

const Item = styled(Paper)(({ theme }) => ({
    backgroundColor: '#fff',
    ...theme.typography.body2,
    textAlign: 'center',
    color: (theme.vars ?? theme).palette.text.secondary,
    ...theme.applyStyles('dark', {
        backgroundColor: '#1A2027',
    }),
}));

function Homepage() {

    const location = useLocation()
    const navigate = useNavigate()
    const hasScrolled = useRef(false)
    const [snackbarMessage, setsnackbarMessage] = useState();
    const [snackbarVariant, setsnackbarVariant] = useState();
    const [snackbarTrigger, setsnackbarTrigger] = useState();

    // 🔔 Function to triggerSnackbar
    const triggerSnackbar = (message, variant) => {
        setsnackbarMessage(message);
        setsnackbarVariant(variant);
        setsnackbarTrigger(true);
    }

    const onSnackbarClose = () => {
        setsnackbarTrigger(false);
    };

    const showPreviousMessage = (location) => {
        if (location.state?.snackbarMessage ) {
            console.log("TRIGGER SNACKBAR")
            console.log(location.state.snackbarMessage, location.state.snackbarVariant)
            triggerSnackbar(location.state.snackbarMessage, location.state.snackbarVariant) 
        }
        window.history.replaceState({}, document.title)
    }

    useEffect(() => {
        showPreviousMessage(location);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location])

    

    useEffect(() => {
        if (hasScrolled.current) return

        const id = location.state?.scrollToId || location.hash.replace('#', '')
        if (!id) return
        console.log("LET'S LOGOUT")
        // showPreviousMessage(location)

        const timer = setTimeout(() => {
            const el = document.getElementById(id)
            if (el) {
                const rect = el.getBoundingClientRect()
                const inView = rect.top >= 0 && rect.bottom <= window.innerHeight
                if (!inView) el.scrollIntoView({ behavior: 'smooth', block: 'start' })

                hasScrolled.current = true
                navigate(`/#${id}`, { replace: `/#${id}`, state: null })
            }
        }, 0)

        return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <div>
            <Grid container spacing={2} xs={8} md={12}>
                <Grid size={12} >
                    <Item>
                        <AppBar />
                        <HeroSection />
                        <CategoryTabs/>
                        <Categories />
                        {/* <BestSeller /> */}
                        <Search />
                        {/* <Subscribers /> */}
                        <AccountCreate />
                        <Gazette />
                        <Snackbar
                            message={snackbarMessage}
                            open={snackbarTrigger}
                            variant={snackbarVariant}
                            onClose={onSnackbarClose}
                            autoHideDuration={5000}
                        />
                        <Footer />
                    </Item>
                </Grid>
            </Grid>
        </div>
    );
}

export default Homepage;