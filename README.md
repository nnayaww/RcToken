# Crowdfunding dApp for NGOs

A full-stack decentralized crowdfunding platform for NGOs, featuring campaign creation, milestone-based escrow, donor voting, and transparent fund management. Built with Solidity smart contracts, a modern React/TypeScript frontend, and seamless Web3 integration.

---

## 🚀 Project Pitch

Empower NGOs to raise funds transparently and securely. Donors contribute to campaigns, and funds are released in milestone-based tranches only after donor approval, ensuring accountability and trust.

---

## ✨ Features

- **Campaign Creation:** NGOs can create campaigns with rich metadata and images (stored on IPFS).
- **Donations:** Anyone can donate to active campaigns using their crypto wallet.
- **Milestone-Based Escrow:** NGOs request milestone payouts; donors vote to approve or reject fund releases.
- **Donor Voting:** Only campaign donors can vote on milestone releases, ensuring community oversight.
- **Transparent Tracking:** All campaign, donation, and milestone data is on-chain and viewable by anyone.
- **Modern UI:** Responsive, accessible, and visually appealing interface with dark mode and custom branding.

---

## 🛠️ Tech Stack

- **Smart Contracts:** Solidity, Hardhat
- **Frontend:** React, TypeScript, Vite, Material UI
- **Web3 Integration:** wagmi, ethers.js
- **IPFS Storage:** web3.storage
- **Network:** Sonic Testnet (or compatible EVM chain)

---

## ⚡ Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/your-repo.git
cd your-repo
```

### 2. Install Dependencies

#### Contracts (root folder)

```bash
npm install
```

#### Frontend

```bash
cd frontend
npm install
```

### 3. Environment Variables

- For IPFS uploads, create a `.env` file in `frontend/`:

  ```env
  VITE_WEB3STORAGE_TOKEN=your_web3storage_api_token
  ```

- (Optional) Add your own RPC endpoints or contract addresses as needed.

### 4. Deploy Smart Contracts

- Update `hardhat.config.js` with your network details if needed.
- Deploy contracts:

  ```bash
  npx hardhat run scripts/deploy.js --network sonic
  ```

- Copy deployed contract addresses to `frontend/src/contracts/campaign.ts` and `frontend/src/contracts/escrow.ts`.

### 5. Run the Frontend

```bash
cd frontend
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧑‍💻 Usage Guide

- **Connect Wallet:** Use the button in the top right to connect your wallet.
- **Browse Campaigns:** View all active campaigns on the homepage.
- **Donate:** Open a campaign and donate any amount (in testnet ETH).
- **NGO Dashboard:** Create new campaigns and request milestone payouts.
- **Milestones:** View milestones on each campaign page and vote to approve or reject fund releases.

---

## 📦 Project Structure

- `contracts/` — Solidity smart contracts
- `frontend/` — React app (Vite + TypeScript)
- `scripts/` — Deployment scripts for Hardhat

---

## 📝 License

MIT License. See [LICENSE](LICENSE) for details.

---

## 🙏 Acknowledgements

- Built with [wagmi](https://wagmi.sh/), [ethers.js](https://docs.ethers.org/), [web3.storage](https://web3.storage/), and [Material UI](https://mui.com/).
- Inspired by the need for transparent, accountable NGO fundraising.

---

## 🚀 Deployment & Verification

### Deploy Contracts

1. Make sure your `.env` contains your Sonic RPC URL and private key:
   ```env
   SONIC_RPC_URL=your_rpc_url
   SONIC_PRIVATE_KEY=your_private_key
   ```
2. Deploy both contracts:
   ```bash
   npx hardhat run scripts/deploy.js --network sonic
   ```
   - Copy the deployed addresses from the output.
   - Update `CAMPAIGN_ADDRESS` and `ESCROW_ADDRESS` in your `.env` and in `frontend/src/contracts/campaign.ts` and `frontend/src/contracts/escrow.ts`.

### Verify Contracts

1. Set the deployed addresses in your `.env`:
   ```env
   CAMPAIGN_ADDRESS=0x...
   ESCROW_ADDRESS=0x...
   ```
2. Run the verification script:
   ```bash
   npx hardhat run scripts/verify.js --network sonic
   ```
   - Make sure your explorer supports Hardhat's verify plugin (Etherscan-compatible or Sonic explorer).

### Deployment Checklist
- [ ] Compile contracts: `npx hardhat compile`
- [ ] Deploy contracts: `npx hardhat run scripts/deploy.js --network sonic`
- [ ] Update addresses in frontend and .env
- [ ] Verify contracts: `npx hardhat run scripts/verify.js --network sonic`
- [ ] Run frontend: `cd frontend && npm run dev`

---

## 🎨 UI/UX & Accessibility Polish
- Fully responsive layout, dark mode, and modern Material UI components.
- Accessible forms and buttons (ARIA labels, keyboard navigation, color contrast).
- Edge-to-edge campaign grid and cards for a modern look.
- Clear error and success feedback for all user actions.
- Footer and AppBar for professional finish.

--- 