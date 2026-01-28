import { Button, ButtonProps, styled } from '@mui/material';

export const StyledNeumorphicButton = styled(Button)(() => ({
  borderRadius: 16,
  padding: '12px 28px',
  transition: 'all 0.3s ease',
  boxShadow: '6px 6px 12px #D1D9E6, -6px -6px 12px #FFFFFF',
  textTransform: 'none',
  fontWeight: 600,
  '&:hover': {
    boxShadow: '8px 8px 16px #D1D9E6, -8px -8px 16px #FFFFFF',
    transform: 'translateY(-2px)',
  },
  '&:active': {
    boxShadow: 'inset 4px 4px 8px #D1D9E6, inset -4px -4px 8px #FFFFFF',
    transform: 'translateY(0) scale(0.98)',
  },
}));

export const NeumorphicButton = (props: ButtonProps) => {
  return <StyledNeumorphicButton {...props} />;
};
