import { TextField, TextFieldProps, styled, alpha } from '@mui/material';

export const StyledNeumorphicTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 16,
    backgroundColor: theme.palette.background.default,
    boxShadow: 'inset 3px 3px 6px #D1D9E6, inset -3px -3px 6px #FFFFFF',
    transition: 'all 0.3s ease',
    '& fieldset': {
      border: 'none',
    },
    '&:hover': {
      boxShadow: 'inset 4px 4px 8px #D1D9E6, inset -4px -4px 8px #FFFFFF',
    },
    '&.Mui-focused': {
      boxShadow: 'inset 2px 2px 4px #D1D9E6, inset -2px -2px 4px #FFFFFF',
      '& fieldset': {
        border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
      },
    },
  },
  '& .MuiInputLabel-root': {
    color: theme.palette.text.secondary,
    '&.Mui-focused': {
      color: theme.palette.primary.main,
    },
  },
}));

export const NeumorphicInput = (props: TextFieldProps) => {
  return <StyledNeumorphicTextField fullWidth variant="outlined" {...props} />;
};
