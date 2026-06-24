import React from "react";
import PropTypes from "prop-types";
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from "@mui/icons-material/Error";
import InfoIcon from "@mui/icons-material/Info";
import CloseIcon from "@mui/icons-material/Close";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Snackbar from "@mui/material/Snackbar";
import SnackbarContent from "@mui/material/SnackbarContent";
import WarningIcon from "@mui/icons-material/Warning";
import { styled } from "@mui/material/styles";

const variantIcon = {
  success: CheckCircleIcon,
  warning: WarningIcon,
  error: ErrorIcon,
  info: InfoIcon
};

// Styled components for MUI v5
const StyledSnackbarContent = styled(SnackbarContent)(({ theme, variant }) => ({
  backgroundColor: variant === 'success' ? '#4caf50' 
    : variant === 'error' ? theme.palette.error.dark 
    : variant === 'warning' ? '#ff9800' 
    : theme.palette.primary.dark,
  borderRadius: 8,
}));

const StyledMessage = styled('span')(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: theme.spacing(1),
}));

const StyledIcon = styled('span')(({ theme }) => ({
  fontSize: 20,
  display: 'flex',
  alignItems: 'center',
  marginRight: theme.spacing(1),
}));

const StyledSnackbar = styled(Snackbar)(({ theme }) => ({
  position: "fixed",
  bottom: theme.spacing(1),
  right: theme.spacing(1),
  zIndex: 1400,
}));

function MySnackbarContent(props) {
  const {
    message,
    onClose,
    onUndo,
    variant,
    ...other
  } = props;
  
  const Icon = variantIcon[variant] ?? InfoIcon;

  const actionButtons = [
    onUndo && (
      <Button 
        key="undo" 
        color="inherit" 
        size="small" 
        onClick={onUndo}
        sx={{ 
          color: '#fff', 
          fontWeight: 500,
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' }
        }}
      >
        UNDO
      </Button>
    ),
    <IconButton
      key="close"
      aria-label="Close"
      color="inherit"
      size="small"
      onClick={onClose}
      sx={{ color: '#fff' }}
    >
      <CloseIcon fontSize="small" />
    </IconButton>
  ].filter(Boolean);

  return (
    <StyledSnackbarContent
      variant={variant}
      aria-describedby="client-snackbar"
      message={
        <StyledMessage id="client-snackbar">
          <StyledIcon>
            <Icon fontSize="small" />
          </StyledIcon>
          {message}
        </StyledMessage>
      }
      action={actionButtons}
      {...other}
    />
  );
}

MySnackbarContent.propTypes = {
  message: PropTypes.node,
  onClose: PropTypes.func,
  onUndo: PropTypes.func,
  variant: PropTypes.oneOf(["success", "warning", "error", "info"]).isRequired,
};

// Main Snackbar Component
const CustomizedSnackbar = ({ 
  message, 
  open, 
  variant, 
  onClose, 
  onUndo, 
  autoHideDuration = 5000,
  anchorOrigin = { vertical: "bottom", horizontal: "right" }
}) => {
  const handleClose = (event, reason) => {
    if (reason === 'clickaway') return;
    onClose();
  };

  if (!open) return null;

  return (
    <StyledSnackbar
      anchorOrigin={anchorOrigin}
      open={open}
      autoHideDuration={autoHideDuration}
      onClose={handleClose}
    >
      <MySnackbarContent
        onClose={onClose}
        onUndo={onUndo}
        variant={variant}
        message={message}
      />
    </StyledSnackbar>
  );
};

CustomizedSnackbar.propTypes = {
  message: PropTypes.string,
  open: PropTypes.bool.isRequired,
  variant: PropTypes.oneOf(["success", "warning", "error", "info"]),
  onClose: PropTypes.func.isRequired,
  onUndo: PropTypes.func,
  autoHideDuration: PropTypes.number,
  anchorOrigin: PropTypes.shape({
    vertical: PropTypes.oneOf(['top', 'bottom']),
    horizontal: PropTypes.oneOf(['left', 'center', 'right']),
  }),
};

CustomizedSnackbar.defaultProps = {
  message: '',
  variant: 'info',
  autoHideDuration: 5000,
  anchorOrigin: { vertical: "bottom", horizontal: "right" },
};

export default CustomizedSnackbar;