import React, { useState } from 'react';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material/styles';
import Publications from '../images/publications_.png';
import Reports from '../images/reports.png';
import Laws from '../images/laws_.png';
import Policies from '../images/policies_.png';
import Statute from '../images/educ_.png';
import Indexes from '../images/bio_.png';
import Revision from '../images/revision_.png';
import FullScreenModal from '../common/Modal';
import CategoryBookTable from '../Tables/CategoryBookTable';

const Item = styled(Paper)(({ theme }) => ({
    margin: 0,
}));

const categories = [
    {
        image: Publications,
        category: 'Publications',
        count: '490+ Books'
    },
    {
        image: Reports,
        category: 'Reports',
        count: '14+ Books'
    },
    {
        image: Statute,
        category: 'Statute Laws',
        count: '22+ Books'
    },
    {
        image: Laws,
        category: 'Law Reports',
        count: '72+ Books'
    },
    {
        image: Indexes,
        category: 'Indexes',
        count: '20+ Books'
    },
    {
        image: Policies,
        category: 'Policies',
        count: '9+ Books'
    },
    {
        image: Revision,
        category: 'Revision Order',
        count: '210+ Books'
    }
];

function Categories() {
    const [modalOpen, setModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('');

    // Function to open modal with category-specific content
    const handleCategoryClick = (categoryName) => {
        setSelectedCategory(categoryName);
        setModalTitle(`${categoryName}`);
        setModalContent(<CategoryBookTable category={categoryName} onViewBook={(book) => {console.log('View book:', book);}}/>);
        setModalOpen(true);
    };

    // Function to close modal
    const handleCloseModal = () => {
        setModalOpen(false);
        setModalTitle('');
        setModalContent(null);
        setSelectedCategory('');
    };

    return (
        <Box flexGrow={1} id="categories">
            <Grid container spacing={2}
                sx={{
                    backgroundColor: "#f4eea0",
                    width: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    display: 'flex',
                    color: 'black'
                }}>
                <Grid item sx={{ width: '100%', textAlign: 'center' }}>
                    <h1 sx={{ fontFamily: 'roboto', fontWeight: 'bold', paddingTop: 4 }}>
                        Browse Categories By List
                    </h1>
                    <Typography style={{ fontFamily: 'Sans-serif', fontSize: 14, fontWeight: 'bold', paddingTop: 1 }}>
                        Explore governments publications organized by category. Find reports, policies, statistics, legislation and more.
                    </Typography>
                    
                    <Grid
                        container
                        spacing={2}
                        rowSpacing={4}
                        columns={{ xs: 3, sm: 8, md: 12 }}
                        sx={{
                            paddingLeft: { xs: 1, sm: 2, md: 4 },
                            flexGrow: 1,
                            alignItems: 'center',
                            width: '100%',
                            marginTop: 5,
                            paddingBottom: 8,
                            justifyContent: 'center'
                        }}
                    >
                        {categories.map((category, index) => (
                            <Grid
                                key={index}
                                item
                                xs={12}
                                sm={6}
                                md={3}
                                sx={{
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    display: 'flex',
                                }}
                            >
                                <Item
                                    elevation={20}
                                    onClick={() => handleCategoryClick(category.category)}
                                    sx={{
                                        height: '80px',
                                        width: '100%',
                                        maxWidth: '240px',
                                        minWidth: '180px',
                                        borderTopLeftRadius: 20,
                                        borderTopRightRadius: 20,
                                        borderBottomLeftRadius: 20,
                                        borderBottomRightRadius: 20,
                                        marginRight: { xs: 0, sm: 1, md: 1 },
                                        border: '2px solid #5e7f9f',
                                        display: 'flex',
                                        cursor: 'pointer',
                                        alignItems: 'center',
                                        justifyContent: 'flex-start',
                                        transition: 'transform 0.2s',
                                        '&:hover': {
                                            transform: 'translateY(-4px)',
                                            border: '2px solid #dba92b'
                                        }
                                    }}
                                >
                                    <Box
                                        component="img"
                                        src={category.image}
                                        alt={category.category}
                                        sx={{
                                            width: 60,
                                            height: 60,
                                            objectFit: 'contain',
                                        }}
                                    />
                                    <Box sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'flex-start',
                                        alignItems: 'left',
                                        paddingTop: 5,
                                        marginRight: 1,
                                        paddingBottom: 1,
                                    }}>
                                        <Typography style={{ fontWeight: 'bold', fontFamily: 'inherit', fontSize: 20 }}>
                                            {category.category}
                                        </Typography>
                                        <Box sx={{
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            gap: 6,
                                            flexWrap: 'wrap',
                                            mb: 4,
                                        }}>
                                            <Typography style={{ fontWeight: 'bold', textAlign: '-khtml-left' }}>
                                                {category.count}
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Item>
                            </Grid>
                        ))}
                    </Grid>
                </Grid>
                
                {/* Modal Component */}
                <FullScreenModal
                    open={modalOpen}
                    onClose={handleCloseModal}
                    title={modalTitle}
                >
                    {modalContent}
                </FullScreenModal>
            </Grid>
        </Box>
    );
}

export default Categories;