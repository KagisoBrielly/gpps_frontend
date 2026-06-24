import React, { useState, useEffect } from 'react';
import { inventoryApi } from '../services/inventoryApi';
import { useToast } from '../../components/ToastProvider';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';

import CircularProgress from '@mui/material/CircularProgress';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { styled } from '@mui/material/styles';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';


const Item = styled(Paper)(({ theme }) => ({
    paddingLeft: 0,

}));

// Styled file upload
const VisuallyHiddenInput = styled('input')({
    clip: 'rect(0 0 0 0)',
    clipPath: 'inset(50%)',
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    left: 0,
    whiteSpace: 'nowrap',
    width: 1,
});

// Form validations
const validations = {
    title: /^[a-zA-Z0-9\s\-':,.!?()]{3,200}$/,
    author: /^[a-zA-Z\s.\-']{2,100}$/,
    isbn: /^(?:\d{10}|\d{13})$/,
    price: /^\d+(\.\d{1,2})?$/,
    stock: /^\d+$/,
    genre: /^[a-zA-Z\s\-']{2,50}$/,
    publisher: /^[a-zA-Z0-9\s\-',&.]{2,100}$/,
    year: /^(19|20)\d{2}$/,
    pages: /^\d+$/,
    description: /^[a-zA-Z0-9\s\-',.!?()]{10,1000}$/,
    language: /^[a-zA-Z\s\-']{2,50}$/
};

const languages = ['English', 'Setswana'];

const AddBookForm = ({ onClose, onSave }) => {
    const { showToast } = useToast();
    const [formData, setFormData] = useState({
        title: '',
        author: '',
        isbn: '',
        price: '',
        stock: '',
        categoryId: '',
        departmentId: '',
        publisher: '',
        year: '',
        pages: '',
        description: '',
        language: 'English',
        isSerial: false,
        familyId: '',
        editionOrVersion: ''
    });

    const [families, setFamilies] = useState([]);
    const [categories, setCategories] = useState([]);
    const [departments, setDepartments] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch product families (serials)
                const famRes = await fetch('http://localhost:5000/api/families');
                if (famRes.ok) {
                    const data = await famRes.json();
                    setFamilies(data.data || []);
                }
                
                // Fetch categories
                const catRes = await fetch('http://localhost:5000/api/categories');
                if (catRes.ok) {
                    const data = await catRes.json();
                    setCategories(data.data || []);
                }

                // Fetch departments
                const deptRes = await fetch('http://localhost:5000/api/departments');
                if (deptRes.ok) {
                    const data = await deptRes.json();
                    setDepartments(data.data || []);
                }
            } catch (error) {
                console.error("Failed to fetch form reference data", error);
            }
        };
        fetchData();
    }, []);

    const [coverImage, setCoverImage] = useState(null);
    const [coverPreview, setCoverPreview] = useState(null);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Handle input changes
    const handleChange = (field) => (event) => {
        const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
        setFormData(prev => ({ ...prev, [field]: value }));

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    // Handle file upload
    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Check file type
            const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
            if (!validTypes.includes(file.type)) {
                setErrors(prev => ({ ...prev, cover: 'Please upload a valid image file (JPEG, PNG, WEBP)' }));
                return;
            }

            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                setErrors(prev => ({ ...prev, cover: 'File size should be less than 5MB' }));
                return;
            }

            setCoverImage(file);
            setErrors(prev => ({ ...prev, cover: '' }));

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setCoverPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Validate a single field
    const validateField = (field, value) => {
        if (!value && field !== 'cover') {
            return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
        }

        if (value && validations[field] && !validations[field].test(value)) {
            switch (field) {
                case 'title':
                    return 'Title must be 3-200 characters (letters, numbers, spaces, and basic punctuation)';
                case 'author':
                    return 'Author name must be 2-100 characters (letters, spaces, dots, and hyphens)';
                case 'isbn':
                    return 'ISBN must be 10 or 13 digits';
                case 'price':
                    return 'Price must be a valid number (e.g., 29.99)';
                case 'stock':
                    return 'Stock must be a positive whole number';
                case 'year':
                    return 'Year must be between 1900 and 2099';
                case 'pages':
                    return 'Pages must be a positive whole number';
                case 'description':
                    return 'Description must be 10-1000 characters';
                default:
                    return `Invalid ${field} format`;
            }
        }
        return '';
    };

    // Handle field blur for validation
    const handleBlur = (field) => () => {
        setTouched(prev => ({ ...prev, [field]: true }));
        const error = validateField(field, formData[field]);
        setErrors(prev => ({ ...prev, [field]: error }));
    };

    // Validate entire form
    const validateForm = () => {
        const newErrors = {};
        const requiredFields = ['title', 'author', 'isbn', 'price', 'stock', 'categoryId', 'departmentId', 'publisher', 'year', 'pages', 'description', 'language'];

        requiredFields.forEach(field => {
            const error = validateField(field, formData[field]);
            if (error) newErrors[field] = error;
        });

        if (formData.isSerial && !formData.familyId) {
            newErrors.familyId = 'Please select a serial/periodical';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async () => {
        // Mark all fields as touched
        const allTouched = {};
        Object.keys(formData).forEach(field => {
            allTouched[field] = true;
        });
        setTouched(allTouched);

        // Validate form
        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            // Prep form data for API submission
            const submitData = new FormData();
            
            // Map basic fields
            submitData.append('title', formData.title);
            submitData.append('price', formData.price);
            submitData.append('stock', formData.stock);
            if (formData.isbn) submitData.append('isbn', formData.isbn);
            if (formData.description) submitData.append('description', formData.description);
            
            // Required backend fields for physical books
            submitData.append('type', 'PHYSICAL');
            submitData.append('format', 'HARDCOPY');
            
            // Pass the category and department names (as expected by product.controller.ts)
            const selectedCategory = categories.find(c => c.id === formData.categoryId);
            const selectedDepartment = departments.find(d => d.id === formData.departmentId);
            
            if (selectedDepartment) submitData.append('department', selectedDepartment.name);
            if (selectedCategory) submitData.append('category', selectedCategory.name);
            
            // Serial fields
            if (formData.isSerial && formData.familyId) {
                submitData.append('familyId', formData.familyId);
                if (formData.editionOrVersion) {
                    submitData.append('editionOrVersion', formData.editionOrVersion);
                }
            }
            
            // Extra form data goes into metadata JSON
            const metadata = {
                author: formData.author,
                publisher: formData.publisher,
                year: formData.year,
                pages: formData.pages,
                language: formData.language
            };
            submitData.append('metadata', JSON.stringify(metadata));

            if (coverImage) {
                submitData.append('file', coverImage);
            }

            // Call API
            const result = await inventoryApi.addBook(submitData);
            
            if (result.status === 'success') {
                if (onSave) {
                    onSave(result.data);
                }
                showToast('Book added successfully!', 'success');
                setTimeout(() => {
                    onClose();
                }, 1500);
            } else {
                showToast(result.message || 'Failed to add book. Please try again.', 'error');
            }
        } catch (error) {
            showToast('Failed to add book. Please try again.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Grid container flexGrow={1} sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
        }}>
            <Item
                elevation={20}
                sx={{
                    width: '800px',
                    maxWidth: '1000px',
                    borderTopLeftRadius: 30,
                    borderTopRightRadius: 30,
                    borderBottomLeftRadius: 30,
                    borderBottomRightRadius: 30,
                    p: 5,
                    border: '2px solid #5e7f9f',
                    transition: 'transform 0.2s',
                    '&:hover': {
                        transform: 'translateY(-4px)',
                        border: '2px solid #dba92b'
                    }
                }}>

                <Box sx={{ maxWidth: 800, mx: 'auto', mb: 10 }}>
                    <Typography variant="h5" sx={{ mb: 1, fontWeight: 600, color: '#d4a04a' }}>
                        Add New Book
                    </Typography>
                    <Typography variant="body2" sx={{ mb: 3, color: '#020202' }}>
                        Fill in the book details below to add to inventory
                    </Typography>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        {/* Basic Information Section */}
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#000000', borderBottom: '1px solid #332f2b', pb: 1 }}>
                            Basic Information
                        </Typography>

                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                            {/* Title */}
                            <TextField
                                fullWidth
                                label="Book Title *"
                                value={formData.title}
                                onChange={handleChange('title')}
                                onBlur={handleBlur('title')}
                                error={touched.title && !!errors.title}
                                helperText={touched.title && errors.title}
                                placeholder="Enter book title"
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            />

                            {/* Author */}
                            <TextField
                                fullWidth
                                label="Author *"
                                value={formData.author}
                                onChange={handleChange('author')}
                                onBlur={handleBlur('author')}
                                error={touched.author && !!errors.author}
                                helperText={touched.author && errors.author}
                                placeholder="Enter author name"
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            />
                        </Box>

                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                            {/* ISBN */}
                            <TextField
                                fullWidth
                                label="ISBN *"
                                value={formData.isbn}
                                onChange={handleChange('isbn')}
                                onBlur={handleBlur('isbn')}
                                error={touched.isbn && !!errors.isbn}
                                helperText={touched.isbn && errors.isbn}
                                placeholder="9781234567890"
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            />

                            {/* Category */}
                            <TextField
                                select
                                fullWidth
                                label="Category *"
                                value={formData.categoryId}
                                onChange={handleChange('categoryId')}
                                onBlur={handleBlur('categoryId')}
                                error={touched.categoryId && !!errors.categoryId}
                                helperText={touched.categoryId && errors.categoryId}
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            >
                                {categories.map((cat) => (
                                    <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                                ))}
                            </TextField>
                        </Box>
                        
                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                            {/* Department */}
                            <TextField
                                select
                                fullWidth
                                label="Department/Ministry *"
                                value={formData.departmentId}
                                onChange={handleChange('departmentId')}
                                onBlur={handleBlur('departmentId')}
                                error={touched.departmentId && !!errors.departmentId}
                                helperText={touched.departmentId && errors.departmentId}
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            >
                                {departments.map((dept) => (
                                    <MenuItem key={dept.id} value={dept.id}>{dept.name}</MenuItem>
                                ))}
                            </TextField>
                            {/* Publisher */}
                            <TextField
                                fullWidth
                                label="Publisher *"
                                value={formData.publisher}
                                onChange={handleChange('publisher')}
                                onBlur={handleBlur('publisher')}
                                error={touched.publisher && !!errors.publisher}
                                helperText={touched.publisher && errors.publisher}
                                placeholder="Enter publisher name"
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            />

                            {/* Year */}
                            <TextField
                                fullWidth
                                label="Publication Year *"
                                value={formData.year}
                                onChange={handleChange('year')}
                                onBlur={handleBlur('year')}
                                error={touched.year && !!errors.year}
                                helperText={touched.year && errors.year}
                                placeholder="2024"
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            />
                        </Box>

                        {/* Serials / Periodicals Section */}
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#000000', borderBottom: '1px solid #332f2b', pb: 1, mt: 1 }}>
                            Publication Series
                        </Typography>

                        <FormControlLabel
                            control={<Checkbox checked={formData.isSerial} onChange={handleChange('isSerial')} sx={{ color: '#d4a04a', '&.Mui-checked': { color: '#d4a04a' } }} />}
                            label="Is this part of a serial/periodical? (e.g. The Gazette)"
                        />

                        {formData.isSerial && (
                            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Select Series/Periodical *"
                                    value={formData.familyId}
                                    onChange={handleChange('familyId')}
                                    error={touched.familyId && !!errors.familyId}
                                    helperText={touched.familyId && errors.familyId}
                                    sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                                >
                                    {families.map((fam) => (
                                        <MenuItem key={fam.id} value={fam.id}>{fam.name}</MenuItem>
                                    ))}
                                    {families.length === 0 && <MenuItem value="" disabled>No series available. Please create one.</MenuItem>}
                                </TextField>

                                <TextField
                                    fullWidth
                                    label="Volume/Edition Number"
                                    value={formData.editionOrVersion}
                                    onChange={handleChange('editionOrVersion')}
                                    placeholder="e.g. Vol. LXI, No. 10"
                                    sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                                />
                            </Box>
                        )}

                        {/* Pricing and Stock Section */}
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#000000', borderBottom: '1px solid #332f2b', pb: 1, mt: 1 }}>
                            Pricing & Stock
                        </Typography>

                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                            {/* Price */}
                            <TextField
                                fullWidth
                                label="Price (Pula) *"
                                type="number"
                                value={formData.price}
                                onChange={handleChange('price')}
                                onBlur={handleBlur('price')}
                                error={touched.price && !!errors.price}
                                helperText={touched.price && errors.price}
                                placeholder="29.99"
                                InputProps={{ inputProps: { min: 0, step: 0.01 } }}
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            />

                            {/* Stock */}
                            <TextField
                                fullWidth
                                label="Stock Quantity *"
                                type="number"
                                value={formData.stock}
                                onChange={handleChange('stock')}
                                onBlur={handleBlur('stock')}
                                error={touched.stock && !!errors.stock}
                                helperText={touched.stock && errors.stock}
                                placeholder="100"
                                InputProps={{ inputProps: { min: 0 } }}
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            />
                        </Box>

                        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                            {/* Pages */}
                            <TextField
                                fullWidth
                                label="Number of Pages *"
                                type="number"
                                value={formData.pages}
                                onChange={handleChange('pages')}
                                onBlur={handleBlur('pages')}
                                error={touched.pages && !!errors.pages}
                                helperText={touched.pages && errors.pages}
                                placeholder="300"
                                InputProps={{ inputProps: { min: 1 } }}
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            />

                            {/* Language */}
                            <TextField
                                select
                                fullWidth
                                label="Language *"
                                value={formData.language}
                                onChange={handleChange('language')}
                                onBlur={handleBlur('language')}
                                error={touched.language && !!errors.language}
                                helperText={touched.language && errors.language}
                                sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                            >
                                {languages.map((lang) => (
                                    <MenuItem key={lang} value={lang}>{lang}</MenuItem>
                                ))}
                            </TextField>
                        </Box>

                        {/* Description */}
                        <TextField
                            fullWidth
                            label="Description *"
                            multiline
                            rows={4}
                            value={formData.description}
                            onChange={handleChange('description')}
                            onBlur={handleBlur('description')}
                            error={touched.description && !!errors.description}
                            helperText={touched.description && errors.description}
                            placeholder="Enter a detailed description of the book..."
                            sx={{ '& .MuiInputLabel-root': { color: '#9a9088' }, '& .MuiOutlinedInput-root': { color: '#000000' } }}
                        />

                        {/* Cover Image Upload */}
                        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#000000', borderBottom: '1px solid #332f2b', pb: 1, mt: 1 }}>
                            Cover Image (Optional)
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                            <Button
                                component="label"
                                variant="outlined"
                                startIcon={<CloudUploadIcon />}
                                sx={{ color: '#d4a04a', borderColor: '#d4a04a' }}
                            >
                                Upload Cover Image
                                <VisuallyHiddenInput
                                    type="file"
                                    accept="image/jpeg,image/png,image/jpg,image/webp"
                                    onChange={handleFileUpload}
                                />
                            </Button>
                            {errors.cover && (
                                <Typography variant="caption" sx={{ color: '#f44336', mt: 1 }}>
                                    {errors.cover}
                                </Typography>
                            )}
                            {coverPreview && (
                                <Box sx={{ mt: 2, textAlign: 'center' }}>
                                    <img
                                        src={coverPreview}
                                        alt="Cover preview"
                                        style={{
                                            maxWidth: 150,
                                            maxHeight: 200,
                                            objectFit: 'cover',
                                            borderRadius: 8,
                                            border: '1px solid #332f2b'
                                        }}
                                    />
                                    <Typography variant="caption" sx={{ display: 'block', color: '#9a9088', mt: 0.5 }}>
                                        {coverImage?.name}
                                    </Typography>
                                </Box>
                            )}
                        </Box>

                        {/* Form Actions */}
                        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 3, pt: 2, borderTop: '1px solid #332f2b' }}>
                            <Button
                                variant="outlined"
                                onClick={onClose}
                                sx={{
                                    color: '#9a9088',
                                    borderColor: '#332f2b',
                                    borderTopRightRadius: 20, borderBottomRightRadius: 20, borderTopLeftRadius: 20, borderBottomLeftRadius: 20,
                                    '&:hover': { background: '#000000', color: '#fff' },
                                }}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                sx={{
                                    background: '#d4a04a',
                                    color: '#111',
                                    borderTopRightRadius: 20, borderBottomRightRadius: 20, borderTopLeftRadius: 20, borderBottomLeftRadius: 20,
                                    '&:hover': { background: '#8d611c', color: '#fff' },
                                    minWidth: 120
                                }}
                            >
                                {isSubmitting ? <CircularProgress size={24} sx={{ color: '#111' }} /> : 'Add Book'}
                            </Button>
                        </Box>
                    </Box>
                </Box>
            </Item>
        </Grid>
    );
};
export default AddBookForm;