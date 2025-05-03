import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CAMPAIGN_ABI, CAMPAIGN_ADDRESS } from '../contracts/campaign';
import { ESCROW_ABI, ESCROW_ADDRESS } from '../contracts/escrow';
import { ethers } from 'ethers';
import { Box, Typography, Card, CardContent, CardMedia, Button, TextField, LinearProgress, Alert, Paper } from '@mui/material';
import { useAccount } from 'wagmi';

export default function CampaignPage() {
  const { id } = useParams();
  const [campaign, setCampaign] = useState<any>(null);
  const [meta, setMeta] = useState<any>({});
  const [image, setImage] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [donating, setDonating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { isConnected, address } = useAccount();
  const [milestones, setMilestones] = useState<any[]>([]);
  const [milestoneLoading, setMilestoneLoading] = useState(false);
  const [milestoneError, setMilestoneError] = useState('');
  const [voteLoading, setVoteLoading] = useState<number | null>(null);
  const [voteError, setVoteError] = useState('');
  const [voteSuccess, setVoteSuccess] = useState('');
  const [releaseLoading, setReleaseLoading] = useState<number | null>(null);
  const [releaseError, setReleaseError] = useState('');
  const [releaseSuccess, setReleaseSuccess] = useState('');

  useEffect(() => {
    async function fetchCampaign() {
      setLoading(true);
      try {
        const provider = new ethers.JsonRpcProvider('https://rpc.blaze.soniclabs.com');
        const contract = new ethers.Contract(CAMPAIGN_ADDRESS, CAMPAIGN_ABI, provider);
        const c = await contract.getCampaign(id);
        setCampaign(c);
        if (c.metadataCID) {
          try {
            const url = `https://${c.metadataCID}.ipfs.w3s.link/metadata.json`;
            const res = await fetch(url);
            const meta = await res.json();
            setMeta(meta);
            if (meta.image) setImage(`https://${c.metadataCID}.ipfs.w3s.link/${meta.image}`);
          } catch {}
        }
        // Fetch milestones from Escrow
        try {
          const escrow = new ethers.Contract(ESCROW_ADDRESS, ESCROW_ABI, provider);
          const count: bigint = await escrow.getMilestones(id);
          const ms = [];
          for (let i = 0; i < Number(count); i++) {
            const m = await escrow.milestones(id, i);
            ms.push({
              ...m,
              amount: ethers.formatEther(m.amount),
              approvals: Number(m.approvals),
              requestTime: Number(m.requestTime),
              idx: i,
            });
          }
          setMilestones(ms);
        } catch (e) {
          setMilestones([]);
        }
      } catch {}
      setLoading(false);
    }
    fetchCampaign();
  }, [id]);

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setDonating(true);
    try {
      if (!window.ethereum) throw new Error('No wallet found');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CAMPAIGN_ADDRESS, CAMPAIGN_ABI, signer);
      const tx = await contract.donate(id, { value: ethers.parseEther(amount) });
      await tx.wait();
      setSuccess('Donation successful!');
      setAmount('');
    } catch (err: any) {
      setError(err.message || 'Donation failed');
    } finally {
      setDonating(false);
    }
  }

  async function handleVote(milestoneId: number) {
    setVoteError('');
    setVoteSuccess('');
    setVoteLoading(milestoneId);
    try {
      if (!window.ethereum) throw new Error('No wallet found');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const escrow = new ethers.Contract(ESCROW_ADDRESS, ESCROW_ABI, signer);
      const tx = await escrow.approveMilestone(id, milestoneId);
      await tx.wait();
      setVoteSuccess('Vote submitted!');
      // Refresh milestones
      const count: bigint = await escrow.getMilestones(id);
      const ms = [];
      for (let i = 0; i < Number(count); i++) {
        const m = await escrow.milestones(id, i);
        ms.push({
          ...m,
          amount: ethers.formatEther(m.amount),
          approvals: Number(m.approvals),
          requestTime: Number(m.requestTime),
          idx: i,
        });
      }
      setMilestones(ms);
    } catch (err: any) {
      setVoteError(err.message || 'Vote failed');
    } finally {
      setVoteLoading(null);
    }
  }

  async function handleRelease(milestoneId: number) {
    setReleaseError('');
    setReleaseSuccess('');
    setReleaseLoading(milestoneId);
    try {
      if (!window.ethereum) throw new Error('No wallet found');
      // --- Kernel permission check ---
      try {
        // Prompt user to switch to Kernel network (if needed)
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x' + parseInt(process.env.REACT_APP_KERNEL_CHAIN_ID || '1337').toString(16) }],
        });
        // Kernel PermissionChecker ABI
        const permissionCheckerABI = [
          {
            "inputs": [
              { "name": "campaignId", "type": "uint256" },
              { "name": "addr", "type": "address" }
            ],
            "name": "hasReleasePermission",
            "outputs": [{ "name": "", "type": "bool" }],
            "stateMutability": "view",
            "type": "function"
          }
        ];
        const kernelProvider = new ethers.BrowserProvider(window.ethereum);
        const kernelSigner = await kernelProvider.getSigner();
        const permissionChecker = new ethers.Contract(
          process.env.REACT_APP_PERMISSION_CHECKER_ADDRESS,
          permissionCheckerABI,
          kernelProvider
        );
        const userAddress = await kernelSigner.getAddress();
        const hasPermission = await permissionChecker.hasReleasePermission(id, userAddress);
        if (!hasPermission) {
          setReleaseError('You do not have permission to release milestone funds.');
          setReleaseLoading(null);
          return;
        }
      } catch (kernelErr) {
        setReleaseError('Kernel permission check failed: ' + (kernelErr?.message || kernelErr));
        setReleaseLoading(null);
        return;
      }
      // --- end Kernel permission check ---
      // Switch back to Sonic network
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x' + parseInt(process.env.REACT_APP_SONIC_CHAIN_ID || 'deaf').toString(16) }],
      });
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const escrow = new ethers.Contract(ESCROW_ADDRESS, ESCROW_ABI, signer);
      const tx = await escrow.releaseMilestoneFunds(id, milestoneId);
      await tx.wait();
      setReleaseSuccess('Milestone funds released!');
      // Refresh milestones
      const count: bigint = await escrow.getMilestones(id);
      const ms = [];
      for (let i = 0; i < Number(count); i++) {
        const m = await escrow.milestones(id, i);
        ms.push({
          ...m,
          amount: ethers.formatEther(m.amount),
          approvals: Number(m.approvals),
          requestTime: Number(m.requestTime),
          idx: i,
        });
      }
      setMilestones(ms);
    } catch (err: any) {
      setReleaseError(err.message || 'Release failed');
    } finally {
      setReleaseLoading(null);
    }
  }

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', width: '100vw', bgcolor: 'background.default' }}><LinearProgress aria-label="Loading" /></Box>;
  if (!campaign) return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', width: '100vw', bgcolor: 'background.default' }}><Alert severity="error">Campaign not found.</Alert></Box>;

  return (
    <Box sx={{ width: '100vw', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>
      <Paper sx={{ maxWidth: 600, width: '100%', p: 3, my: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography variant="h4" mb={2}>{meta.name || campaign.name}</Typography>
        {image && <CardMedia component="img" height="240" image={image} alt={meta.name || campaign.name || 'Campaign image'} sx={{ mb: 2 }} />}
        <Typography variant="body1" mb={2}>{meta.description || campaign.description}</Typography>
        <Typography variant="body2">Goal: {ethers.formatEther(campaign.goal)} ETH</Typography>
        <Typography variant="body2">Raised: {ethers.formatEther(campaign.raised)} ETH</Typography>
        <Box component="form" onSubmit={handleDonate} sx={{ display: 'flex', gap: 2, alignItems: 'center', mt: 3 }} aria-label="Donate to campaign">
          <TextField label="Amount (ETH)" type="number" value={amount} onChange={e => setAmount(e.target.value)} required size="small" inputProps={{ 'aria-label': 'Donation amount in ETH' }} id="donation-amount" name="donation-amount" />
          <Button type="submit" variant="contained" disabled={donating || !isConnected} aria-label="Donate">{donating ? 'Donating...' : 'Donate'}</Button>
        </Box>
        {error && <Alert severity="error" sx={{ mt: 2 }} role="alert" tabIndex={-1}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mt: 2 }} role="status" tabIndex={-1}>{success}</Alert>}
        {!isConnected && <Alert severity="warning" sx={{ mt: 2 }} role="alert" tabIndex={-1}>Connect your wallet to donate.</Alert>}
        <Box mt={4} aria-label="Milestones" aria-busy={milestoneLoading}>
          <Typography variant="h6">Milestones</Typography>
          {milestones.length === 0 && <Typography>No milestones yet.</Typography>}
          {milestones.map((m, idx) => (
            <Card key={idx} sx={{ my: 1 }}>
              <CardContent>
                <Typography>{m.description}</Typography>
                <Typography variant="body2">Amount: {m.amount} ETH</Typography>
                <Typography variant="body2">Approvals: {m.approvals}</Typography>
                <Typography variant="body2">Status: {m.released ? 'Released' : 'Pending'}</Typography>
                {isConnected && (
                  <Button
                    variant="outlined"
                    sx={{ mt: 1 }}
                    disabled={voteLoading === m.idx}
                    onClick={() => handleVote(m.idx)}
                    aria-label={`Vote to approve milestone ${idx + 1}`}
                  >
                    {voteLoading === m.idx ? 'Voting...' : 'Vote to Approve'}
                  </Button>
                )}
                {isConnected && !m.released && (
                  <Button
                    variant="contained"
                    sx={{ mt: 1, ml: 1 }}
                    disabled={releaseLoading === m.idx}
                    onClick={() => handleRelease(m.idx)}
                    aria-label={`Release funds for milestone ${idx + 1}`}
                  >
                    {releaseLoading === m.idx ? 'Releasing...' : 'Release Funds'}
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
          {voteError && <Alert severity="error" sx={{ mt: 2 }} role="alert" tabIndex={-1}>{voteError}</Alert>}
          {voteSuccess && <Alert severity="success" sx={{ mt: 2 }} role="status" tabIndex={-1}>{voteSuccess}</Alert>}
          {releaseError && <Alert severity="error" sx={{ mt: 2 }} role="alert" tabIndex={-1}>{releaseError}</Alert>}
          {releaseSuccess && <Alert severity="success" sx={{ mt: 2 }} role="status" tabIndex={-1}>{releaseSuccess}</Alert>}
        </Box>
      </Paper>
    </Box>
  );
} 