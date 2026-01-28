import { Paper, PaperProps, styled } from '@mui/material';

export const NeumorphicPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
  boxShadow: '10px 10px 20px #D1D9E6, -10px -10px 20px #FFFFFF',
  border: '1px solid rgba(255, 255, 255, 0.6)',
  backdropFilter: 'blur(10px)',
  transition: 'all 0.3s ease-in-out',
}));

export const NeumorphicCard = ({ children, ...props }: PaperProps) => {
  return (
    <NeumorphicPaper elevation={0} {...props}>
      {children}
    </NeumorphicPaper>
  );
};
