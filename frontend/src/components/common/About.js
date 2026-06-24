import React from "react";
import { Box } from "@mui/material";
import { Grid } from "@mui/material";
import { Typography } from "@mui/material";
import { styled } from '@mui/material/styles';
import Paper from '@mui/material/Paper';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import Divider from '@mui/material/Divider';
import { Navigate } from "react-router-dom";
import ResponsiveAppBar from "./AppBar";


const Item = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(1),
  textAlign: 'center',
}));

function AboutSection() {
  return (
    <Box
      id="about"
      sx={{
        py: 2,
        px: 2,
        backgroundColor: "#b2bac5",
        mt: 8
      }}
    >
     <ResponsiveAppBar /> 
      <Grid item xs={12} md={6}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: "bold",
            mb: 2,
          }}
        >
          About Us
        </Typography>
      </Grid>
      <Typography sx={{
        mt: 2,
        textAlign: 'justify',
        lineHeight: 1.8,
        px: { xs: 2, sm: 4, md: 8 }
      }}>
        Welcome to our Government Online Bookstore — your trusted digital gateway to official publications, knowledge resources, and public information.
        Our platform is designed to provide citizens, researchers, students, and professionals with convenient access to a wide range of government-issued materials.
        These include policy documents, legal frameworks, educational resources, statistical reports, and other publications that support transparency, learning, and national development.
        We are committed to making government information easily accessible through a simple, secure, and user-friendly online experience.
        Users can browse publications by subject, search for specific titles, and purchase or download materials in both digital and print formats. ()
        Our bookstore serves as a central hub for authoritative content produced by various government departments and agencies.
        By bringing these resources together in one place, we aim to promote informed decision-making, academic research, and public awareness.
      </Typography>

      <Divider
        sx={{
          my: 5,
          borderColor: '#5e7f9f',
          borderBottomWidth: 2,
          width: '60%',
          mx: 'auto'
        }}
      />
      <Grid item xs={12} md={6}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 'bold',
            textAlign: 'center'
          }}
        >
          Mission ✔
        </Typography>
        <p style={{
          fontSize: '1.05rem',
          lineHeight: '1.7',
          color: 'var(--text-primary)',
          margin: 0
        }}>
          To facilitate efficient and effective communication systems by providing reliable printing,
          binding and Related Services for the Government and the Public.
        </p>
      </Grid>

      <Grid item xs={12} sm={6} md={4} sx={{ display: 'flex', justifyContent: 'center' }}>
        <Item
          elevation={20}
          sx={{
            height: '90px',
            width: '100%',
            maxWidth: '220px',
            minWidth: '180px',
            borderRadius: 10,
            marginRight: { xs: 0, sm: 1, md: 5 },
            marginTop: 3,
            border: '2px solid #5e7f9f',
            transition: 'transform 0.2s',
            '&:hover': {
              transform: 'translateY(-4px)',
              border: '2px solid #dba92b'
            }
          }}
        >
          <MenuBookIcon sx={{ fontSize: 40, color: '#4285f4' }} />
          <Typography sx={{ fontSize: 16, fontWeight: 'bold', mt: 1 }}>
            Knowledge Access
          </Typography>
        </Item>

        <Item
          elevation={20}
          sx={{
            height: '90px',
            width: '100%',
            maxWidth: '220px',
            minWidth: '180px',
            borderRadius: 10,
            marginRight: { xs: 0, sm: 1, md: 5 },
            marginTop: 3,
            border: '2px solid #5e7f9f',
            transition: 'transform 0.2s',
            '&:hover': {
              transform: 'translateY(-4px)',
              border: '2px solid #dba92b'
            }
          }}
        >
          <LightbulbIcon sx={{ fontSize: 40, color: '#4285f4' }} />
          <Typography sx={{ fontSize: 16, fontWeight: 'bold', mt: 1 }}>
            Innovation
          </Typography>
        </Item>
        <Item
          elevation={20}
          sx={{
            height: '90px',
            width: '100%',
            maxWidth: '220px',
            minWidth: '180px',
            borderRadius: 10,
            marginRight: { xs: 0, sm: 1, md: 5 },
            marginTop: 3,
            border: '2px solid #5e7f9f',
            transition: 'transform 0.2s',
            '&:hover': {
              transform: 'translateY(-4px)',
              border: '2px solid #dba92b'
            }
          }}
        >
          <LocalShippingIcon sx={{ fontSize: 40, color: '#4285f4' }} />
          <Typography sx={{ fontSize: 16, fontWeight: 'bold', mt: 1 }}>
            Delivery
          </Typography>
        </Item>
        <Item
          elevation={20}
          sx={{
            height: '90px',
            width: '100%',
            maxWidth: '220px',
            minWidth: '180px',
            borderRadius: 10,
            marginRight: { xs: 0, sm: 1, md: 5 },
            marginTop: 3,
            border: '2px solid #5e7f9f',
            transition: 'transform 0.2s',
            '&:hover': {
              transform: 'translateY(-4px)',
              border: '2px solid #dba92b'
            }
          }}
        >
          <ShoppingCartIcon sx={{ fontSize: 40, color: '#4285f4' }} />
          <Typography sx={{ fontSize: 16, fontWeight: 'bold', mt: 1 }}>
            Easy Access
          </Typography>
        </Item>
      </Grid>

      <Divider
        sx={{
          my: 5,
          borderColor: '#5e7f9f',
          borderBottomWidth: 2,
          width: '60%',
          mx: 'auto'
        }}
      />

      <Grid item xs={12} md={6}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 'bold',
            pt: 2,
            textAlign: 'center'
          }}
        >
          Vision 🚀
        </Typography>
      </Grid>

      {/* ✅ MAP SECTION */}
      <Box sx={{ mt: 8 }}>
        <Typography variant="" gutterBottom>
          <h1 sx={{ fontFamily: 'roboto', fontWeight: 'bold', paddingTop: 4, backgroundColor: 'red' }}>
            Find Us 📍
          </h1>
        </Typography>

        <Box
          sx={{
            width: '100vw',
            position: 'relative',
            left: '50%',
            right: '50%',
            marginLeft: '-50vw',
            marginRight: '-50vw',
          }}
        >
          <iframe
            title="Our Location"
            src="https://www.google.com/maps?q=Gaborone,Botswana&output=embed"
            width="99%"
            height="400"
            style={{ border: 0 }}
            loading="lazy"
          />
        </Box>
      </Box>
    </Box>
  );
}

export default AboutSection;