import { useState, useRef } from 'react';
import { 
  Box, Typography, Grid, MenuItem, 
  Stack, Dialog, DialogTitle, 
  DialogContent, DialogActions, Divider,
  Fade, CircularProgress, Tooltip, InputAdornment,
  keyframes, styled as muiStyled
} from '@mui/material';

// RFID Pulse Animation
const pulse = keyframes`
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(0, 90, 49, 0.7);
  }
  70% {
    transform: scale(1);
    box-shadow: 0 0 0 15px rgba(0, 90, 49, 0);
  }
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(0, 90, 49, 0);
  }
`;

const PulsingBox = muiStyled(Box, {
  shouldForwardProp: (prop) => prop !== 'active'
})<{ active?: boolean }>(({ active }) => ({
  p: 3,
  borderRadius: '50%',
  transition: 'all 0.3s ease',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  animation: active ? `${pulse} 1.5s infinite ease-in-out` : 'none',
}));
import { NeumorphicCard } from '../components/common/NeumorphicCard';
import { NeumorphicButton } from '../components/common/NeumorphicButton';
import { NeumorphicInput } from '../components/common/NeumorphicInput';
import ContactlessIcon from '@mui/icons-material/Contactless';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import SearchIcon from '@mui/icons-material/Search';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import HistoryIcon from '@mui/icons-material/History';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../services/api';

const DistributionPage = () => {
  const queryClient = useQueryClient();
  const [selectedItem, setSelectedItem] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [staffSearch, setStaffSearch] = useState('');
  
  const [scannedMember, setScannedMember] = useState<any>(null);
  const [scannedStaff, setScannedStaff] = useState<any>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);

  const memberInputRef = useRef<HTMLInputElement>(null);
  const staffInputRef = useRef<HTMLInputElement>(null);

  // Fetch lists from GAS
  const { data: lists = { members: [], staffs: [] }, isLoading: isFetchingLists } = useQuery({
    queryKey: ['lists'],
    queryFn: api.getLists
  });

  // Fetch distribution records for today's summary
  const { data: allRecords = [] } = useQuery({
    queryKey: ['reports'],
    queryFn: api.getReports
  });

  const todayCount = (allRecords as any[]).filter(r => {
    const today = new Date().toISOString().split('T')[0];
    return r.signedAt && r.signedAt.startsWith(today);
  }).length;

  const handleMemberScan = (val: string) => {
    const member = (lists.members as any[]).find(m => m.userId === val);
    if (member) {
      // Check for duplicate in actual records
      const isDuplicate = (allRecords as any[]).some(r => 
        r.itemId === selectedItem && r.userId === val
      );

      if (isDuplicate) {
        setDuplicateDialogOpen(true);
        setMemberSearch('');
      } else {
        setScannedMember(member);
        toast.success(`已讀取組員: ${member.userName}`);
        setTimeout(() => staffInputRef.current?.focus(), 300);
      }
    } else {
      toast.error('查無此組員代號');
      setMemberSearch('');
    }
  };

  const handleStaffScan = (val: string) => {
    const staff = (lists.staffs as any[]).find(s => s.staffId === val);
    if (staff) {
      setScannedStaff(staff);
      toast.success(`已驗證發放人員: ${staff.staffName}`);
    } else {
      toast.error('查無此發放人員代號');
      setStaffSearch('');
    }
  };

  const submitMutation = useMutation({
    mutationFn: api.submitDistribution,
    onSuccess: (res) => {
      if (res.success) {
        toast.success('發放紀錄已成功儲存至 Google Sheets');
        queryClient.invalidateQueries({ queryKey: ['reports'] });
        resetForm();
      } else {
        toast.error(res.message || '儲存失敗');
      }
    },
    onSettled: () => setIsSubmitting(false)
  });

  const handleSubmit = async () => {
    if (!selectedItem || !scannedMember || !scannedStaff) return;
    
    setIsSubmitting(true);
    submitMutation.mutate({
      itemId: selectedItem,
      userId: scannedMember.userId,
      userName: scannedMember.userName,
      staffId: scannedStaff.staffId,
      staffName: scannedStaff.staffName,
      status: 1,
      signedAt: new Date().toISOString()
    });
  };

  const resetForm = () => {
    setMemberSearch('');
    setStaffSearch('');
    setScannedMember(null);
    setScannedStaff(null);
    memberInputRef.current?.focus();
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <Stack spacing={4}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
              發放作業
            </Typography>
            <Typography variant="body1" color="text.secondary">
              請先選擇品項，接著刷入組員與發放人員卡片
            </Typography>
          </Box>
          <NeumorphicCard sx={{ py: 1, px: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
            <HistoryIcon color="primary" />
            <Box>
              <Typography variant="caption" color="text.secondary">今日已發放</Typography>
              <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1 }}>{todayCount} 件</Typography>
            </Box>
          </NeumorphicCard>
        </Box>

        <Grid container spacing={4}>
          <Grid item xs={12}>
            <NeumorphicCard>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="center">
                <Box 
                  sx={{ 
                    p: 2, 
                    borderRadius: 4, 
                    bgcolor: 'rgba(0, 90, 49, 0.1)', 
                    display: 'flex' 
                  }}
                >
                  <ShoppingBagIcon color="primary" sx={{ fontSize: 32 }} />
                </Box>
                <Box sx={{ flexGrow: 1, width: '100%' }}>
                  <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>選擇發放品項</Typography>
                  <NeumorphicInput
                    select
                    fullWidth
                    value={selectedItem}
                    onChange={(e) => setSelectedItem(e.target.value)}
                    placeholder="請選擇品項..."
                    disabled={isFetchingLists}
                  >
                    <MenuItem value="反光背心">反光背心</MenuItem>
                    <MenuItem value="安全手套">安全手套</MenuItem>
                    <MenuItem value="工作帽">工作帽</MenuItem>
                    <MenuItem value="RFID 識別證">RFID 識別證</MenuItem>
                  </NeumorphicInput>
                </Box>
              </Stack>
            </NeumorphicCard>
          </Grid>

          <Grid item xs={12} md={6}>
            <NeumorphicCard 
              sx={{ 
                height: '100%', 
                transition: 'all 0.5s ease',
                ...(scannedMember && {
                  border: '2px solid',
                  borderColor: 'primary.main',
                  bgcolor: 'rgba(0, 90, 49, 0.02)'
                })
              }}
            >
              <Stack spacing={3} alignItems="center" sx={{ py: 2 }}>
                <PulsingBox 
                  active={!!scannedMember}
                  sx={{ 
                    bgcolor: scannedMember ? 'primary.main' : 'rgba(0, 0, 0, 0.05)',
                    color: scannedMember ? 'white' : 'text.disabled',
                    boxShadow: scannedMember ? '0 8px 20px rgba(0, 90, 49, 0.3)' : 'none'
                  }}
                >
                  <ContactlessIcon sx={{ fontSize: 48 }} />
                </PulsingBox>
                
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>組員刷卡簽到</Typography>
                  <Typography variant="body2" color="text.secondary">請刷 RFID 卡或手動輸入人事代號</Typography>
                </Box>

                <NeumorphicInput
                  inputRef={memberInputRef}
                  placeholder="輸入代號並按 Enter"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleMemberScan(memberSearch)}
                  disabled={isFetchingLists || !!scannedMember}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <Fade in={!!scannedMember}>
                  <Box sx={{ width: '100%' }}>
                    {scannedMember && (
                      <Stack 
                        direction="row" 
                        spacing={2} 
                        alignItems="center" 
                        sx={{ 
                          p: 2, 
                          borderRadius: 3, 
                          bgcolor: 'white',
                          boxShadow: 'inset 2px 2px 5px rgba(0,0,0,0.05)'
                        }}
                      >
                        <Box sx={{ p: 1, bgcolor: 'primary.main', borderRadius: 2, color: 'white' }}>
                          <PersonIcon />
                        </Box>
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                            {scannedMember.userName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {scannedMember.userId} • {scannedMember.department}
                          </Typography>
                        </Box>
                        <Box sx={{ flexGrow: 1 }} />
                        <Tooltip title="清除重新掃描">
                          <NeumorphicButton 
                            size="small" 
                            color="inherit" 
                            onClick={() => {
                              setScannedMember(null);
                              setMemberSearch('');
                              setTimeout(() => memberInputRef.current?.focus(), 100);
                            }}
                            sx={{ minWidth: 40, p: 1 }}
                          >
                            修改
                          </NeumorphicButton>
                        </Tooltip>
                      </Stack>
                    )}
                  </Box>
                </Fade>
              </Stack>
            </NeumorphicCard>
          </Grid>

          <Grid item xs={12} md={6}>
            <NeumorphicCard 
              sx={{ 
                height: '100%',
                transition: 'all 0.5s ease',
                ...(scannedStaff && {
                  border: '2px solid',
                  borderColor: 'secondary.main',
                  bgcolor: 'rgba(144, 158, 143, 0.05)'
                })
              }}
            >
              <Stack spacing={3} alignItems="center" sx={{ py: 2 }}>
                <PulsingBox 
                  active={!!scannedStaff}
                  sx={{ 
                    bgcolor: scannedStaff ? 'secondary.main' : 'rgba(0, 0, 0, 0.05)',
                    color: scannedStaff ? 'white' : 'text.disabled',
                    boxShadow: scannedStaff ? '0 8px 20px rgba(144, 158, 143, 0.3)' : 'none'
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 48 }} />
                </PulsingBox>
                
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>發放人員驗證</Typography>
                  <Typography variant="body2" color="text.secondary">請發放人員刷卡進行二次驗證</Typography>
                </Box>

                <NeumorphicInput
                  inputRef={staffInputRef}
                  placeholder="輸入代號並按 Enter"
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleStaffScan(staffSearch)}
                  disabled={isFetchingLists || !!scannedStaff || !scannedMember}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <AdminPanelSettingsIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <Fade in={!!scannedStaff}>
                  <Box sx={{ width: '100%' }}>
                    {scannedStaff && (
                      <Stack 
                        direction="row" 
                        spacing={2} 
                        alignItems="center" 
                        sx={{ 
                          p: 2, 
                          borderRadius: 3, 
                          bgcolor: 'white',
                          boxShadow: 'inset 2px 2px 5px rgba(0,0,0,0.05)'
                        }}
                      >
                        <Box sx={{ p: 1, bgcolor: 'secondary.main', borderRadius: 2, color: 'white' }}>
                          <AdminPanelSettingsIcon />
                        </Box>
                        <Box>
                          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                            {scannedStaff.staffName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {scannedStaff.staffId} • {scannedStaff.role}
                          </Typography>
                        </Box>
                        <Box sx={{ flexGrow: 1 }} />
                        <Tooltip title="清除重新驗證">
                          <NeumorphicButton 
                            size="small" 
                            color="inherit" 
                            onClick={() => {
                              setScannedStaff(null);
                              setStaffSearch('');
                              setTimeout(() => staffInputRef.current?.focus(), 100);
                            }}
                            sx={{ minWidth: 40, p: 1 }}
                          >
                            修改
                          </NeumorphicButton>
                        </Tooltip>
                      </Stack>
                    )}
                  </Box>
                </Fade>
              </Stack>
            </NeumorphicCard>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ textAlign: 'center', mt: 4 }}>
              <NeumorphicButton 
                variant="contained" 
                size="large" 
                disabled={isFetchingLists || !selectedItem || !scannedMember || !scannedStaff || isSubmitting}
                onClick={handleSubmit}
                sx={{ 
                  px: 10, 
                  py: 2, 
                  fontSize: '1.25rem',
                  borderRadius: 4,
                  minWidth: 300
                }}
                startIcon={isSubmitting ? <CircularProgress size={24} color="inherit" /> : <CheckCircleIcon />}
              >
                {isSubmitting ? '處理中...' : '確認領取'}
              </NeumorphicButton>
              
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center', gap: 4 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main' }}>
                    {lists.members.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">組員總數</Typography>
                </Box>
                <Divider orientation="vertical" flexItem />
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: 'secondary.main' }}>
                    {lists.staffs.length}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">人員總數</Typography>
                </Box>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Stack>

      {/* Popups & Notifications */}
      <Dialog 
        open={duplicateDialogOpen} 
        onClose={() => setDuplicateDialogOpen(false)}
        PaperProps={{ sx: { borderRadius: 5, p: 1 } }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', color: 'error.main', fontWeight: 700 }}>
          <ErrorIcon sx={{ mr: 1.5, fontSize: 32 }} /> 重複領取警告
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ py: 1 }}>
            系統偵測到此組員 <strong>今日已領取過</strong> 該項物品。
            <br />
            請確認是否為誤操作，或聯繫管理人員進行補發。
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <NeumorphicButton onClick={() => setDuplicateDialogOpen(false)} color="primary" variant="contained">
            確定
          </NeumorphicButton>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DistributionPage;
