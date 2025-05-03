import { useEffect, useState } from 'react';
import { CAMPAIGN_ABI, CAMPAIGN_ADDRESS } from '../contracts/campaign';
import { ethers } from 'ethers';
import { Card, CardContent, CardMedia, Typography, Grid, CircularProgress, Box, Button, TextField, Paper } from '@mui/material';

interface Campaign {
  id: number;
  ngo: string;
  name: string;
  description: string;
  goal: string;
  raised: string;
  createdAt: number;
  active: boolean;
  metadataCID: string;
  image?: string;
}

export default function Homepage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');

  useEffect(() => {
    async function fetchCampaigns() {
      setLoading(true);
      try {
        // Connect to the contract (read-only)
        const provider = new ethers.JsonRpcProvider('https://rpc.blaze.soniclabs.com');
        const contract = new ethers.Contract(CAMPAIGN_ADDRESS, CAMPAIGN_ABI, provider);
        const nextId: bigint = await contract.nextCampaignId();
        const ids = Array.from({ length: Number(nextId) }, (_, i) => i);
        const campaignPromises = ids.map(async (id) => {
          const c = await contract.getCampaign(id);
          // Fetch metadata from IPFS
          let meta: any = {};
          let imageUrl = '';
          if (c.metadataCID) {
            try {
              const url = `https://${c.metadataCID}.ipfs.w3s.link/metadata.json`;
              const res = await fetch(url);
              meta = await res.json();
              // Try to get image from IPFS if present
              if (meta.image) {
                imageUrl = `https://${c.metadataCID}.ipfs.w3s.link/${meta.image}`;
              }
            } catch {}
          }
          return {
            id: Number(c.id),
            ngo: c.ngo,
            name: meta.name || c.name,
            description: meta.description || c.description,
            goal: ethers.formatEther(c.goal),
            raised: ethers.formatEther(c.raised),
            createdAt: Number(c.createdAt),
            active: c.active,
            metadataCID: c.metadataCID,
            image: imageUrl,
          };
        });
        setCampaigns(await Promise.all(campaignPromises));
      } catch (err) {
        setCampaigns([]);
      } finally {
        setLoading(false);
      }
    }
    fetchCampaigns();
  }, []);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}><CircularProgress aria-label="Loading" /></Box>;

  return (
    <Box sx={{ width: '100vw', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>
      <Paper sx={{ maxWidth: 600, width: '100%', p: 3, my: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography variant="h3" mb={4} sx={{ my: 4, textAlign: 'center', width: '100%' }}>Active Campaigns</Typography>
        <Grid container spacing={4} sx={{ width: '100%', margin: 0, justifyContent: 'center', alignItems: 'center' }}>
          {campaigns.map(c => (
            <Grid item xs={12} sm={6} md={4} key={c.id} sx={{ display: 'flex', justifyContent: 'center' }}>
              <Card sx={{ width: '100%', maxWidth: 350, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {c.image && <CardMedia component="img" height="180" image={c.image} alt={c.name} />}
                <CardContent sx={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Typography variant="h5" sx={{ textAlign: 'center' }}>{c.name}</Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom sx={{ textAlign: 'center' }}>{c.description}</Typography>
                  <Typography variant="body2" sx={{ textAlign: 'center' }}>Goal: {c.goal} ETH</Typography>
                  <Typography variant="body2" sx={{ textAlign: 'center' }}>Raised: {c.raised} ETH</Typography>
                  <Button variant="contained" href={`/campaign/${c.id}`} sx={{ mt: 2, alignSelf: 'center' }}>View Campaign</Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
        <TextField label="Amount (ETH)" type="number" value={amount} onChange={e => setAmount(e.target.value)} required size="small" id="campaign-amount" name="campaign-amount" />
      </Paper>
    </Box>
  );
} 