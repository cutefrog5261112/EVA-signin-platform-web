import { useState } from 'react';
import { 
  Box, Tabs, Tab, Container, Typography, 
  AppBar, Toolbar, useMediaQuery, useTheme,
  Avatar, Stack, IconButton, Tooltip
} from '@mui/material';
import WarehousePage from './pages/WarehousePage';
import DistributionPage from './pages/DistributionPage';
import ReportPage from './pages/ReportPage';
import LoginPage from './pages/LoginPage';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import WarehouseOutlinedIcon from '@mui/icons-material/WarehouseOutlined';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import { Toaster, toast } from 'sonner';

function App() {
  const [user, setUser] = useState<any>(null);
  const [currentTab, setCurrentTab] = useState(0);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleLogout = () => {
    setUser(null);
    toast.info('已登出系統');
  };

  if (!user) {
    return (
      <>
        <Toaster position="top-center" richColors />
        <LoginPage onLogin={setUser} />
      </>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, minHeight: '100vh', bgcolor: 'background.default' }}>
      <Toaster position="top-center" richColors />
      
      <AppBar 
        position="sticky" 
        color="inherit" 
        elevation={0}
        sx={{ 
          backdropFilter: 'blur(10px)', 
          bgcolor: 'rgba(250, 249, 246, 0.8)',
          borderBottom: '1px solid rgba(0,0,0,0.08)',
          boxShadow: '0 2px 10px rgba(0,0,0,0.02)'
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar 
              variant="rounded" 
              sx={{ 
                bgcolor: 'primary.main', 
                width: 40, 
                height: 40,
                boxShadow: '4px 4px 8px #D1D9E6, -4px -4px 8px #FFFFFF'
              }}
            >
              <Typography sx={{ fontWeight: 800, fontSize: '1.2rem' }}>E</Typography>
            </Avatar>
            {!isMobile && (
              <Box>
                <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 800, lineHeight: 1.2 }}>
                  EVA AIR
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, letterSpacing: 1 }}>
                  SIGNIN PLATFORM
                </Typography>
              </Box>
            )}
          </Stack>

          <Tabs 
            value={currentTab} 
            onChange={handleTabChange} 
            textColor="primary" 
            indicatorColor="primary"
            variant={isMobile ? "fullWidth" : "standard"}
            sx={{
              '& .MuiTab-root': {
                minWidth: isMobile ? 'auto' : 120,
                fontWeight: 700,
                fontSize: isMobile ? '0.85rem' : '1rem',
              }
            }}
          >
            <Tab icon={isMobile ? <WarehouseOutlinedIcon /> : undefined} label={isMobile ? "" : "倉儲紀錄"} />
            <Tab icon={isMobile ? <AssignmentOutlinedIcon /> : undefined} label={isMobile ? "" : "發放作業"} />
            <Tab icon={isMobile ? <BarChartOutlinedIcon /> : undefined} label={isMobile ? "" : "報表匯出"} />
          </Tabs>

          <Stack direction="row" spacing={1}>
            <Tooltip title="系統設定">
              <IconButton size="small">
                <SettingsIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="登出">
              <IconButton size="small" color="error" onClick={handleLogout}>
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: { xs: 2, md: 4 }, pb: 8 }}>
        <Box 
          sx={{ 
            animation: 'fadeIn 0.5s ease-in-out',
            '@keyframes fadeIn': {
              '0%': { opacity: 0, transform: 'translateY(10px)' },
              '100%': { opacity: 1, transform: 'translateY(0)' }
            }
          }}
        >
          {currentTab === 0 && <WarehousePage />}
          {currentTab === 1 && <DistributionPage />}
          {currentTab === 2 && <ReportPage />}
        </Box>
      </Container>
    </Box>
  );
}

export default App;
