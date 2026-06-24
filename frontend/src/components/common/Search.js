import React, { useState } from 'react';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';

function Search() {

    const booksData = [
        { title: "President Act", category: "Reports" },
        { title: "Merwalela", category: "Publications" },
        { title: "1984", category: "Policies" },
        { title: "The Rise To Power", category: "Indexes" },
        { title: "Matsieng", category: "Statute Laws" },
        { title: "Ba tsile", category: "Publications" },
        { title: "Lekgotla", category: "Policies" },
        { title: "Mosako", category: "Indexes" },
        { title: "Mabiletsa", category: "Statute Laws" },
    ];

    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('');
    const [results, setResults] = useState([]);

    const handleChange = (e) => {
        const { value, name } = e.target;
        if (name === 'query') {
            setQuery(value);
        } else if (name === 'category') {
            setCategory(value);
        }
    };


    const handleSubmit = (e) => {
        e.preventDefault();

        let filtered = booksData;


        if (query.trim()) {
            filtered = filtered.filter((book) =>
                book.title.toLowerCase().includes(query.toLowerCase())
            );
        }


        if (category.trim()) {
            filtered = filtered.filter((book) =>
                book.category.toLowerCase().includes(category.toLowerCase())
            );
        }

        setResults(filtered);
    };


    const handleCategory = (selectedCategory) => {
        const filtered = booksData.filter(
            (book) => book.category === selectedCategory
        );
        setResults(filtered);
        setQuery('');
        setCategory('');
    };


    const handleReset = () => {
        setResults([]);
        setQuery('');
        setCategory('');
    };

        const showAll = () => {
        setResults(booksData);

    };

    return (
        <Box flexGrow={1} id="searchResults">
            <Grid container spacing={2}
                sx={{
                    backgroundColor: "#95c4ea",
                    width: '100%',
                    justifyContent: 'center',
                    alignItems: 'center',
                    display: 'flex',
                    color: 'black',
                    py: 6
                }}>
                <Grid item sx={{ width: '100%', textAlign: 'center' }}>
                    <h1  sx={{
                        fontFamily: 'roboto', fontWeight: 'bold', paddingTop: 4
                    }}>
                        📚 Find Your Book
                    </h1>

                    <Box component="form" onSubmit={handleSubmit} sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: 2,
                        flexWrap: 'wrap',
                        mb: 4,
                        px: 2
                    }}>
                        <TextField
                            name="query"
                            placeholder="Search book/author/ISBN"
                            variant="outlined"
                            size="small"
                            value={query}
                            onChange={handleChange}
                            sx={{
                                width: { xs: '100%', sm: 300 },
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '20px',
                                    backgroundColor: 'white',
                                    '& fieldset': {
                                        border: '2px solid #5e7f9f',
                                    }
                                }
                            }}
                        />
                        <TextField
                            name="category"
                            placeholder="Categories"
                            variant="outlined"
                            size="small"
                            value={category}
                            onChange={handleChange}
                            sx={{
                                width: { xs: '100%', sm: 200 },
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: '20px',
                                    backgroundColor: 'white',
                                    '& fieldset': {
                                        border: '2px solid #5e7f9f',
                                    }
                                }
                            }}
                        />
                        <Button
                            variant="contained"
                            type="submit"
                            sx={{
                                borderRadius: '20px',
                                backgroundColor: '#de9d12',
                                textTransform: 'none',
                                padding: '8px 32px',
                                '&:hover': {
                                    backgroundColor: '#c48a0a'
                                }
                            }}
                        >
                            Search
                        </Button>
                        <Button
                            variant="outlined"
                            type="button"
                            onClick={handleReset}
                            sx={{
                                borderRadius: '20px',
                                borderColor: '#de9d12',
                                color: '#de9d12',
                                textTransform: 'none',
                                padding: '8px 32px',
                                '&:hover': {
                                    borderColor: '#c48a0a',
                                    color: '#c48a0a',
                                    backgroundColor: 'rgba(222, 157, 18, 0.1)'
                                }
                            }}
                        >
                            Reset
                        </Button>
                    </Box>

                    <Box sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        margin: "8px 0",
                        justifyContent: "center",
                        flexWrap: "wrap",
                        px: 2
                    }}>
                        <Typography variant="h6" style={{ fontWeight: 'bold' }}>
                            Popular Categories:
                        </Typography>
                        <Chip
                            label="Indexes"
                            onClick={() => handleCategory("Indexes")}
                            sx={{
                                borderRadius: '20px',
                                border: '1px solid #de9d12',
                                backgroundColor: 'white',
                                cursor: 'pointer',
                                '&:hover': {
                                    backgroundColor: '#de9d12',
                                    color: 'white'
                                }
                            }}
                        />
                        <Chip
                            label="Statute Laws"
                            onClick={() => handleCategory("Statute Laws")}
                            sx={{
                                borderRadius: '20px',
                                border: '1px solid #de9d12',
                                backgroundColor: 'white',
                                cursor: 'pointer',
                                '&:hover': {
                                    backgroundColor: '#de9d12',
                                    color: 'white'
                                }
                            }}
                        />
                        <Chip
                            label="Publications"
                            onClick={() => handleCategory("Publications")}
                            sx={{
                                borderRadius: '20px',
                                border: '1px solid #de9d12',
                                backgroundColor: 'white',
                                cursor: 'pointer',
                                '&:hover': {
                                    backgroundColor: '#de9d12',
                                    color: 'white'
                                }
                            }}
                        />
                        <Chip
                            label="Reports"
                            onClick={() => handleCategory("Reports")}
                            sx={{
                                borderRadius: '20px',
                                border: '1px solid #de9d12',
                                backgroundColor: 'white',
                                cursor: 'pointer',
                                '&:hover': {
                                    backgroundColor: '#de9d12',
                                    color: 'white'
                                }
                            }}
                        />
                        <Chip
                            label="Show All"
                            onClick={showAll}
                            sx={{
                                borderRadius: '20px',
                                border: '1px solid #de9d12',
                                backgroundColor: '#de9d12',
                                color: 'white',
                                cursor: 'pointer',
                                '&:hover': {
                                    backgroundColor: '#c48a0a',
                                }
                            }}
                        />
                    </Box>

                    <Box sx={{
                        mt: 4,
                        width: '100%',
                        maxWidth: '900px',
                        margin: '0 auto',
                        px: 2
                    }}>
                        <Typography variant="h5" style={{
                            fontFamily: 'roboto',
                            fontWeight: 'bold',
                            mb: 3
                        }}>
                            {/* Results ({results.length}) */}
                        </Typography>
                        {results.length === 0 ? (
                            <Typography style={{
                                fontFamily: 'Sans-serif',
                                fontSize: 14,
                                color: '#666',
                                py: 3
                            }}>
                                Try a search a publication or select category above.
                            </Typography>
                        ) : (
                            <Grid container spacing={2}>
                                {results.map((book, index) => (
                                    <Grid item xs={12} sm={6} md={4} key={index}>
                                        <Paper elevation={2} sx={{
                                            p: 2,
                                            borderRadius: '12px',
                                            border: '1px solid #de9d12',
                                            textAlign: 'center',
                                            transition: 'transform 0.2s',
                                            '&:hover': {
                                                transform: 'translateY(-4px)'
                                            }
                                        }}>
                                            <Typography variant="h6" style={{ fontWeight: 'bold', mb: 1 }}>
                                                {book.title}
                                            </Typography>
                                            <Typography variant="body2" style={{ color: '#666' }}>
                                                Category: {book.category}
                                            </Typography>
                                        </Paper>
                                    </Grid>
                                ))}
                            </Grid>
                        )}
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default Search;