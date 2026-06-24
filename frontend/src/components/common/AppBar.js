import React, { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import MenuIcon from '@mui/icons-material/Menu';
import Container from '@mui/material/Container';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import SearchIcon from "../images/search icon.png"
import LOGO from "../images/logo.png"
import InputAdornment from '@mui/material/InputAdornment';
import Input from '@mui/material/Input';
import FormControl from '@mui/material/FormControl';
import { useNavigate } from "react-router-dom";
import { useScroll } from '../../ScrollContext';
import { useCart } from '../LocalCartContext';
import CartIcon from '../common/CartIcon';
import OneGovIcon from '../images/gov_icon.png';


const pages = ['Home', 'About', 'Categories', 'Publications'];

function ResponsiveAppBar() {

  const [anchorElNav, setAnchorElNav] = useState(null);
  const [isHovered, setIsHovered] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { addToCart } = useCart();


  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleSearchChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      scrollTo('searchResults')
      //Query the Search API with this
      //navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  };

  const navigate = useNavigate();
  const { scrollTo } = useScroll();

  return (
    <Box flexGrow={1} sx={{ overflowX: 'auto' }}>
      <Grid container spacing={2}>
        <Grid item  >
          <AppBar position="fixed" sx={{ backgroundColor: '#95c4ea', marginBottom: '10' }}>
            <Container maxWidth="100%">
              <Toolbar disableGutters
                sx={{
                  px: { xs: 2, md: 5 },
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                }}>
                <img alt='logo' src={LOGO} height={60} sx={{ display: { xs: 'none', md: 'flex' }, mr: 1 }} />
                <Box sx={{ flexGrow: 1, display: { xs: 'flex', md: 'none' } }}>
                  <IconButton
                    size="large"
                    aria-controls="menu-appbar"
                    aria-haspopup="true"
                    onClick={handleOpenNavMenu}
                    color="inherit"
                  >
                    <MenuIcon />
                  </IconButton>
                  <Menu
                    id="menu-appbar"
                    anchorEl={anchorElNav}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'left',
                    }}
                    keepMounted
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'left',
                    }}
                    open={Boolean(anchorElNav)}
                    onClose={handleCloseNavMenu}
                    sx={{ display: { xs: 'block', md: 'none' } }}
                  >
                    {pages.map((page) => (
                      <MenuItem key={page} onClick={handleCloseNavMenu}>
                        <Typography style={{ textAlign: 'center' }}>{page}</Typography>
                      </MenuItem>
                    ))}
                  </Menu>
                </Box>
                <Avatar src={LOGO}  sx={{ display: { xs: 'flex', md: 'none' }, mr: 1 }} />

                <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' } }}>
                  <Button
                    sx={{ marginRight: 2, my: 2, color: isHovered === 'Home' ? '#f3f1f1' : '#000000', display: 'block' }}
                    onMouseEnter={() => { setIsHovered('Home') }}
                    onMouseLeave={handleMouseLeave}
                    onClick={() => scrollTo('home')}
                  >
                    Home
                  </Button>
                  <Button
                    sx={{ marginRight: 2, my: 2, color: isHovered === 'About' ? '#f3f1f1' : '#000000', display: 'block' }}
                    onMouseEnter={() => { setIsHovered('About') }}
                    onMouseLeave={handleMouseLeave}
                    onClick={() => {
                      navigate("/about");
                    }}
                  >
                    About
                  </Button>
                  <Button
                    sx={{ marginRight: 2, my: 2, color: isHovered === 'Categories' ? '#f3f1f1' : '#000000', display: 'block' }}
                    onMouseEnter={() => { setIsHovered('Categories') }}
                    onMouseLeave={handleMouseLeave}
                    onClick={() => scrollTo('categories')}
                  >
                    Categories
                  </Button>
                  <Button
                    onClick={() => {
                      navigate("/publications");
                    }}
                    sx={{ marginRight: 2, my: 2, color: isHovered === 'Publications' ? '#f3f1f1' : '#000000', display: 'block' }}
                    onMouseEnter={() => { setIsHovered('Publications') }}
                    onMouseLeave={handleMouseLeave}
                  >
                    Subscriber
                  </Button>
                </Box>
                <Box sx={{
                  display: { xs: 'none', md: 'flex' },
                  alignItems: 'center',
                  bgcolor: 'white',
                  borderRadius: 20,
                  overflow: 'hidden'
                }}>
                  <FormControl variant="standard">
                    <Input
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onKeyPress={handleKeyPress}
                      disableUnderline
                      sx={{
                        px: 4,
                        py: 0.5,
                        width: '100%',
                        fontSize: '0.9rem',
                        '& input': { padding: '4px 0' }
                      }}
                      placeholder="Enter a keyword..."
                      id="input-with-icon-adornment"
                      startAdornment={
                        <InputAdornment position="start" >
                          <Avatar src={SearchIcon} />
                        </InputAdornment>
                      } />
                  </FormControl>
                  <Button
                    variant='small'
                    sx={{ color: isHovered === 'Search' ? '#95c4ea' : '#f3f1f1', backgroundColor: '#000000', borderTopRightRadius: 20, borderBottomRightRadius: 20, height: "37px" }}
                    onMouseEnter={() => { setIsHovered('Search') }}
                    onMouseLeave={handleMouseLeave}
                    onClick={handleSearch}
                  >
                    Search
                  </Button>
                </Box>
                <Box sx={{pl:4}}>
                  <CartIcon />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'flex-end', xs: 'none', md: 'flex' }}>
                  <Button
                    sx={{ height: "30px", color: isHovered === 'SignIn' ? '#95c4ea' : '#f3f1f1', backgroundColor: "black", borderRadius: 20, padding: "10px", marginRight: "10px" }}
                    onMouseEnter={() => { setIsHovered('SignIn') }}
                    onMouseLeave={handleMouseLeave}
                    onClick={() => {
                      navigate("/login");
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    sx={{ height: "30px", color: isHovered === 'Subscribe' ? '#95c4ea' : "#ffffff", backgroundColor: "#000000", borderRadius: 20, padding: "10px" }}
                    onMouseEnter={() => { setIsHovered('Subscribe') }}
                    onMouseLeave={handleMouseLeave}
                    onClick={() => window.open('https://1gov.gov.bw/')}
                  >
                    1Gov Citizen
                  </Button>
                </Box>
              </Toolbar>
            </Container>
          </AppBar>
        </Grid>
      </Grid>
    </Box>
  );
}
export default ResponsiveAppBar;