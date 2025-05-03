import { Routes, Route, Link } from 'react-router-dom';
import Homepage from './pages/Homepage';
import CampaignPage from './pages/CampaignPage';
import NGODashboard from './pages/NGODashboard';
import { ThemeProvider, createTheme, CssBaseline, AppBar, Toolbar, Typography, Button, Box, Container, Switch, FormControlLabel } from '@mui/material';
import { WagmiConfig, createConfig, useAccount, useConnect, useDisconnect, http } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';

// Define your Sonic chain (replace chainId if needed)
const sonicChain = {
  id: 2021398, // Example Sonic chainId, replace with actual if different
  name: 'Sonic',
  network: 'sonic',
  nativeCurrency: { name: 'SONIC', symbol: 'SONIC', decimals: 18 },
  rpcUrls: { default: { http: ['https://rpc.blaze.soniclabs.com'] } },
  blockExplorers: { default: { name: 'Sonic Explorer', url: 'https://explorer.soniclabs.com' } },
  testnet: true,
};

const config = createConfig({
  chains: [sonicChain],
  connectors: [injected()],
  transports: {
    2021398: http('https://rpc.blaze.soniclabs.com'),
  },
});

const queryClient = new QueryClient();

const getTheme = (mode: 'light' | 'dark') => createTheme({
  palette: {
    mode,
    primary: { main: '#370617' },
    background: {
      default: mode === 'light'
        ? 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
        : '#1a1a1a',
      paper: mode === 'light' ? '#fff' : '#232323',
    },
  },
  shape: { borderRadius: 12 },
});

function WalletButton() {
  const { address, isConnected } = useAccount();
  const { connectors, connect } = useConnect();
  const { disconnect } = useDisconnect();
  if (!isConnected) return (
    <Button color="inherit" onClick={() => connect({ connector: connectors[0] })}>
      Connect Wallet
    </Button>
  );
  return <Button color="inherit" onClick={() => disconnect()}>{address?.slice(0, 6)}...{address?.slice(-4)}</Button>;
}

function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        width: '100%',
        py: 2,
        px: 2,
        mt: 'auto',
        bgcolor: 'background.paper',
        textAlign: 'center',
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <Typography variant="body2" color="text.secondary">
        © {new Date().getFullYear()} Your Project Name. All rights reserved.
      </Typography>
    </Box>
  );
}

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const theme = getTheme(darkMode ? 'dark' : 'light');

  return (
    <QueryClientProvider client={queryClient}>
      <WagmiConfig config={config}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <AppBar position="static" color="primary">
            <Toolbar>
              <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
                <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>Campaigns</Link>
              </Typography>
              <Button color="inherit" component={Link} to="/campaign/1">Campaign</Button>
              <Button color="inherit" component={Link} to="/ngo">NGO Dashboard</Button>
              <FormControlLabel
                control={<Switch checked={darkMode} onChange={() => setDarkMode(m => !m)} color="default" />}
                label={darkMode ? 'Dark' : 'Light'}
                sx={{ ml: 2 }}
              />
              <WalletButton />
            </Toolbar>
          </AppBar>
          <Box
            sx={{
              p: 3,
              minHeight: '100vh',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start',
              bgcolor: 'background.default',
              background: theme.palette.mode === 'light'
                ? 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
                : '#1a1a1a',
            }}
          >
            <Container maxWidth={false} disableGutters>
              <Routes>
                <Route path="/" element={<Homepage />} />
                <Route path="/campaign/:id" element={<CampaignPage />} />
                <Route path="/ngo" element={<NGODashboard />} />
              </Routes>
            </Container>
            <Footer />
          </Box>
        </ThemeProvider>
      </WagmiConfig>
    </QueryClientProvider>
  );
}

export default App;
