import React, { useState } from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useScroll } from '../../ScrollContext';


function Subcribers() {
    const [isHovered, setIsHovered] = useState(null);

    const { scrollTo } = useScroll();

    const handleMouseLeave = () => {
        setIsHovered(false);
    };


    return (
        <Box flexGrow={1}>
            <Grid container spacing={2}
                sx={{
                    backgroundColor: "#1a93cb",
                    width: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    display: 'flex',
                    paddingBottom: 10,
                    color: 'black'
                }}>

                <Grid item sx={{ color: '#fff' }}>
                    <h1 sx={{ fontFamily: 'roboto', fontWeight: 'bold', paddingTop: 8 }}>
                        Get In Touch With Our Consultant
                    </h1>
                    <Typography style={{ fontFamily: 'Sans-serif', fontSize: 18, fontWeight: 'bold', paddingTop: 1 }}>
                        Our support team is ready to support you with any questions you may have regarding our publications.
                    </Typography>
                    <Button
                        variant='outlined'
                        size='large'
                        sx={{
                            color: isHovered === 'Get in touch' ? '#e8ac14 ' : '#f8f8f8',
                            backgroundColor: "#000000",
                            borderRadius: 10,
                            marginTop: 3,

                        }}
                        onMouseEnter={() => { setIsHovered('Get in touch') }}
                        onMouseLeave={handleMouseLeave}
                        onClick={() => scrollTo('about')}
                    >
                        Get in touch
                    </Button>
                </Grid>
            </Grid>
        </Box>
    );
}

export default Subcribers;