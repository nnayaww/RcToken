// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Campaign {
    struct CampaignData {
        uint256 id;
        address ngo;
        string name;
        string description;
        uint256 goal;
        uint256 raised;
        uint256 createdAt;
        bool active;
        string metadataCID; // IPFS hash for metadata
    }

    struct Donation {
        address donor;
        uint256 amount;
        uint256 timestamp;
    }

    uint256 public nextCampaignId;
    mapping(uint256 => CampaignData) public campaigns;
    mapping(uint256 => Donation[]) public donations;
    mapping(uint256 => mapping(address => uint256)) public donorContributions;

    event CampaignCreated(uint256 indexed id, address indexed ngo, string name, uint256 goal);
    event DonationReceived(uint256 indexed campaignId, address indexed donor, uint256 amount);

    function createCampaign(string memory name, string memory description, uint256 goal, string memory metadataCID) external {
        require(goal > 0, "Goal must be positive");
        uint256 campaignId = nextCampaignId++;
        campaigns[campaignId] = CampaignData({
            id: campaignId,
            ngo: msg.sender,
            name: name,
            description: description,
            goal: goal,
            raised: 0,
            createdAt: block.timestamp,
            active: true,
            metadataCID: metadataCID
        });
        emit CampaignCreated(campaignId, msg.sender, name, goal);
    }

    function donate(uint256 campaignId) external payable {
        CampaignData storage c = campaigns[campaignId];
        require(c.active, "Campaign not active");
        require(msg.value > 0, "Donation must be positive");
        c.raised += msg.value;
        donations[campaignId].push(Donation({
            donor: msg.sender,
            amount: msg.value,
            timestamp: block.timestamp
        }));
        donorContributions[campaignId][msg.sender] += msg.value;
        emit DonationReceived(campaignId, msg.sender, msg.value);
    }

    function getDonations(uint256 campaignId) external view returns (Donation[] memory) {
        return donations[campaignId];
    }

    function getCampaign(uint256 campaignId) external view returns (CampaignData memory) {
        return campaigns[campaignId];
    }
} 