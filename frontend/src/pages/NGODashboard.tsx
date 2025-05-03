import { useState } from 'react';
import { Web3Storage } from 'web3.storage';
import { CAMPAIGN_ABI, CAMPAIGN_ADDRESS } from '../contracts/campaign';
import { ESCROW_ABI, ESCROW_ADDRESS } from '../contracts/escrow';
import { Box, Button, TextField, Typography, LinearProgress, Alert, Paper } from '@mui/material';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { ethers } from 'ethers';

function getAccessToken() {
  return import.meta.env.VITE_WEB3STORAGE_TOKEN;
}

function makeStorageClient() {
  return new Web3Storage({ token: getAccessToken() });
}

export default function NGODashboard() {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [goal, setGoal] = useState('');
  const [milestone, setMilestone] = useState('');
  const [amount, setAmount] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [cid, setCid] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [milestoneCampaignId, setMilestoneCampaignId] = useState('');
  const [milestoneLoading, setMilestoneLoading] = useState(false);
  const [milestoneError, setMilestoneError] = useState('');
  const [milestoneSuccess, setMilestoneSuccess] = useState('');
  const { address, isConnected } = useAccount();

  async function handleCreateCampaign(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setUploading(true);
    try {
      // 1. Upload metadata to IPFS
      const metadata = { name, description: desc, goal, image: file ? file.name : undefined };
      const metadataBlob = new Blob([JSON.stringify(metadata)], { type: 'application/json' });
      const files = file ? [file, new File([metadataBlob], 'metadata.json')] : [new File([metadataBlob], 'metadata.json')];
      const client = makeStorageClient();
      const cid = await client.put(files);
      setCid(cid);
      // 2. Call contract
      if (!window.ethereum) throw new Error('No wallet found');
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CAMPAIGN_ADDRESS, CAMPAIGN_ABI, signer);
      const tx = await contract.createCampaign(name, desc, ethers.parseEther(goal), cid);
      await tx.wait();
      setSuccess('Campaign created successfully!');
      setName(''); setDesc(''); setGoal(''); setFile(null); setCid('');
    } catch (err: any) {
      setError(err.message || 'Error creating campaign');
    } finally {
      setUploading(false);
    }
  }

  return (
    <Box sx={{ width: '100vw', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>
      <Paper sx={{ maxWidth: 500, width: '100%', p: 3, my: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography variant="h4" mb={2} sx={{ textAlign: 'center', width: '100%' }}>NGO Dashboard</Typography>
        <Typography variant="h6" sx={{ textAlign: 'center', width: '100%' }}>Create Campaign</Typography>
        <Box component="form" onSubmit={handleCreateCampaign} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField label="Name" value={name} onChange={e => setName(e.target.value)} required id="campaign-name" name="campaign-name" />
          <TextField label="Description" value={desc} onChange={e => setDesc(e.target.value)} required id="campaign-description" name="campaign-description" />
          <TextField label="Goal (ETH)" type="number" value={goal} onChange={e => setGoal(e.target.value)} required id="campaign-goal" name="campaign-goal" />
          <label htmlFor="campaign-image">
            <input id="campaign-image" type="file" title="Upload campaign image" style={{ display: 'none' }} onChange={e => setFile(e.target.files?.[0] || null)} />
            <Button variant="outlined" component="span">Upload Image</Button>
            {file && <span style={{ marginLeft: 8 }}>{file.name}</span>}
          </label>
          <Button type="submit" variant="contained" disabled={uploading || !isConnected}>{uploading ? 'Uploading...' : 'Create Campaign'}</Button>
          {uploading && <LinearProgress aria-label="Uploading" />}
          {cid && <Typography variant="body2">IPFS CID: {cid}</Typography>}
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}
          {!isConnected && <Alert severity="warning">Connect your wallet to create a campaign.</Alert>}
        </Box>
        <Typography variant="h6" mt={4} sx={{ textAlign: 'center', width: '100%' }}>Submit Milestone</Typography>
        <Box component="form" onSubmit={async e => {
          e.preventDefault();
          setMilestoneError('');
          setMilestoneSuccess('');
          setMilestoneLoading(true);
          try {
            if (!window.ethereum) throw new Error('No wallet found');
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const escrow = new ethers.Contract(ESCROW_ADDRESS, ESCROW_ABI, signer);
            const tx = await escrow.requestMilestone(
              parseInt(milestoneCampaignId),
              milestone,
              ethers.parseEther(amount)
            );
            await tx.wait();
            setMilestoneSuccess('Milestone requested successfully!');
            setMilestone(''); setAmount(''); setMilestoneCampaignId('');
          } catch (err: any) {
            setMilestoneError(err.message || 'Error requesting milestone');
          } finally {
            setMilestoneLoading(false);
          }
        }} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField label="Campaign ID" type="number" value={milestoneCampaignId} onChange={e => setMilestoneCampaignId(e.target.value)} required id="milestone-campaign-id" name="milestone-campaign-id" />
          <TextField label="Milestone Description" value={milestone} onChange={e => setMilestone(e.target.value)} required id="milestone-description" name="milestone-description" />
          <TextField label="Amount (ETH)" type="number" value={amount} onChange={e => setAmount(e.target.value)} required id="milestone-amount" name="milestone-amount" />
          <Button type="submit" variant="outlined" disabled={milestoneLoading || !isConnected}>{milestoneLoading ? 'Submitting...' : 'Submit'}</Button>
          {milestoneLoading && <LinearProgress aria-label="Submitting milestone" />}
          {milestoneError && <Alert severity="error">{milestoneError}</Alert>}
          {milestoneSuccess && <Alert severity="success">{milestoneSuccess}</Alert>}
          {!isConnected && <Alert severity="warning">Connect your wallet to submit a milestone.</Alert>}
        </Box>
      </Paper>
    </Box>
  );
} 