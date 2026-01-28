import { useState } from 'react';
import { 
  Box, Typography, Stack, InputAdornment, 
  CircularProgress, Fade 
} from '@mui/material';
import { NeumorphicCard } from '../components/common/NeumorphicCard';
import { NeumorphicButton } from '../components/common/NeumorphicButton';
import { NeumorphicInput } from '../components/common/NeumorphicInput';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { toast } from 'sonner';

interface LoginPageProps {
  onLogin: (user: any) => void;
}

const LoginPage = ({ onLogin }: LoginPageProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error('請輸入帳號與密碼');
      return;
    }

    setIsLoading(true);
    // Simulate login
    setTimeout(() => {
      setIsLoading(false);
      toast.success('登入成功');
      onLogin({ id: username, name: '長榮管理員' });
    }, 1500);
  };

  return (
    <Box 
      sx={{ 
        height: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #FAF9F6 0%, #F0F2F0 100%)'
      }}
    >
      <Fade in={true} timeout={800}>
        <Box sx={{ width: '100%', maxWidth: 450, px: 2 }}>
          <NeumorphicCard sx={{ p: 5 }}>
            <Stack spacing={4} alignItems="center">
              <Box sx={{ textAlign: 'center' }}>
                <Box 
                  sx={{ 
                    width: 80, 
                    height: 80, 
                    bgcolor: 'primary.main', 
                    borderRadius: 4, 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    mb: 2,
                    mx: 'auto',
                    boxShadow: '8px 8px 16px #D1D9E6, -8px -8px 16px #FFFFFF'
                  }}
                >
                  <Typography variant="h3" sx={{ color: 'white', fontWeight: 800 }}>E</Typography>
                </Box>
                <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main', letterSpacing: 2 }}>
                  EVA AIR
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, mt: 0.5 }}>
                  SIGNIN PLATFORM • 物品發放平台
                </Typography>
              </Box>

              <form onSubmit={handleLogin} style={{ width: '100%' }}>
                <Stack spacing={3}>
                  <NeumorphicInput
                    label="員工編號"
                    placeholder="例如: EVA12345"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlineIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <NeumorphicInput
                    label="密碼"
                    type="password"
                    placeholder="請輸入密碼"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlinedIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <Box sx={{ pt: 2 }}>
                    <NeumorphicButton
                      type="submit"
                      variant="contained"
                      color="primary"
                      fullWidth
                      size="large"
                      disabled={isLoading}
                      sx={{ py: 2, fontSize: '1.1rem' }}
                    >
                      {isLoading ? <CircularProgress size={26} color="inherit" /> : '登入系統'}
                    </NeumorphicButton>
                  </Box>
                </Stack>
              </form>

              <Typography variant="caption" color="text.disabled" sx={{ textAlign: 'center' }}>
                © 2026 EVA AIRWAYS CORP. ALL RIGHTS RESERVED.
              </Typography>
            </Stack>
          </NeumorphicCard>
        </Box>
      </Fade>
    </Box>
  );
};

export default LoginPage;
