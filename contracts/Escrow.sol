// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ICampaign {
    function campaigns(uint256) external view returns (
        uint256 id,
        address ngo,
        string memory name,
        string memory description,
        uint256 goal,
        uint256 raised,
        uint256 createdAt,
        bool active
    );
}

contract Escrow {
    struct Milestone {
        string description;
        uint256 amount;
        bool requested;
        bool released;
        uint256 approvals;
        uint256 requestTime;
        mapping(address => bool) voted;
    }

    address public campaignContract;
    uint256 public votingPeriod = 3 days;

    // campaignId => milestones
    mapping(uint256 => Milestone[]) public milestones;
    // campaignId => donor => bool
    mapping(uint256 => mapping(address => bool)) public isDonor;
    // campaignId => donor addresses
    mapping(uint256 => address[]) public donorList;

    event DonorRegistered(uint256 indexed campaignId, address indexed donor);
    event MilestoneRequested(uint256 indexed campaignId, uint256 indexed milestoneId, string description, uint256 amount);
    event MilestoneApproved(uint256 indexed campaignId, uint256 indexed milestoneId, address indexed donor);
    event FundsReleased(uint256 indexed campaignId, uint256 indexed milestoneId, uint256 amount);

    modifier onlyNGO(uint256 campaignId) {
        (, address ngo,,,,,,) = ICampaign(campaignContract).campaigns(campaignId);
        require(msg.sender == ngo, "Only NGO can call");
        _;
    }

    constructor(address _campaignContract) {
        campaignContract = _campaignContract;
    }

    // Called by Campaign contract when a donation is made
    function registerDonor(uint256 campaignId, address donor) external {
        require(msg.sender == campaignContract, "Only Campaign contract");
        if (!isDonor[campaignId][donor]) {
            isDonor[campaignId][donor] = true;
            donorList[campaignId].push(donor);
            emit DonorRegistered(campaignId, donor);
        }
    }

    function requestMilestone(uint256 campaignId, string memory description, uint256 amount) external onlyNGO(campaignId) {
        Milestone storage m = milestones[campaignId].push();
        m.description = description;
        m.amount = amount;
        m.requested = true;
        m.released = false;
        m.approvals = 0;
        m.requestTime = block.timestamp;
        emit MilestoneRequested(campaignId, milestones[campaignId].length - 1, description, amount);
    }

    function approveMilestone(uint256 campaignId, uint256 milestoneId) external {
        require(isDonor[campaignId][msg.sender], "Not a donor");
        Milestone storage m = milestones[campaignId][milestoneId];
        require(!m.voted[msg.sender], "Already voted");
        require(!m.released, "Already released");
        m.voted[msg.sender] = true;
        m.approvals++;
        emit MilestoneApproved(campaignId, milestoneId, msg.sender);
    }

    /**
     * Releases milestone funds to the NGO if approved by majority or after timeout.
     * Fetches NGO address from Campaign contract.
     */
    function releaseMilestoneFunds(uint256 campaignId, uint256 milestoneId) external {
        Milestone storage m = milestones[campaignId][milestoneId];
        require(m.requested && !m.released, "Invalid milestone");
        uint256 donorCount = getDonorCount(campaignId);
        bool approved = m.approvals > donorCount / 2;
        bool timeout = block.timestamp > m.requestTime + votingPeriod;
        require(approved || timeout, "Not approved or timeout");
        m.released = true;
        // Fetch NGO address from Campaign contract
        (, address ngo,,,,,,) = ICampaign(campaignContract).campaigns(campaignId);
        // Transfer funds to NGO (uncomment the next line for real transfers)
        // payable(ngo).transfer(m.amount);
        emit FundsReleased(campaignId, milestoneId, m.amount);
    }

    /**
     * Returns milestone details for frontend use.
     */
    function getMilestone(uint256 campaignId, uint256 milestoneId) external view returns (
        string memory description,
        uint256 amount,
        bool requested,
        bool released,
        uint256 approvals,
        uint256 requestTime
    ) {
        Milestone storage m = milestones[campaignId][milestoneId];
        return (m.description, m.amount, m.requested, m.released, m.approvals, m.requestTime);
    }

    function getMilestones(uint256 campaignId) external view returns (uint256) {
        return milestones[campaignId].length;
    }

    function getDonorCount(uint256 campaignId) public view returns (uint256 count) {
        return donorList[campaignId].length;
    }

    function getDonors(uint256 campaignId) external view returns (address[] memory) {
        return donorList[campaignId];
    }
} 