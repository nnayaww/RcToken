// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title PermissionChecker
 * @dev Contract to verify if a user has permission to release milestone funds
 */
contract PermissionChecker {
    address public owner;
    
    // Mapping from campaign ID to donor address to donation amount
    mapping(uint256 => mapping(address => uint256)) public donations;
    
    // Events
    event DonationRecorded(uint256 campaignId, address donor, uint256 amount);
    
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * @dev Record a donation (can only be called by owner)
     * @param campaignId The ID of the campaign
     * @param donor The address of the donor
     * @param amount The donation amount
     */
    function recordDonation(uint256 campaignId, address donor, uint256 amount) public {
        require(msg.sender == owner, "Only owner can record donations");
        donations[campaignId][donor] = amount;
        emit DonationRecorded(campaignId, donor, amount);
    }
    
    /**
     * @dev Check if an address has permission to release milestone funds
     * @param campaignId The ID of the campaign
     * @param addr The address to check
     * @return bool True if the address has permission, false otherwise
     */
    function hasReleasePermission(uint256 campaignId, address addr) public view returns (bool) {
        // Check if sender is the admin
        bool isAdmin = addr == owner;
        // Check if sender is a donor to this campaign
        bool isDonor = donations[campaignId][addr] > 0;
        
        return isAdmin || isDonor;
    }
    
    /**
     * @dev Get donation amount for a specific campaign and donor
     * @param campaignId The ID of the campaign
     * @param donor The donor address
     * @return The donation amount
     */
    function getDonation(uint256 campaignId, address donor) public view returns (uint256) {
        return donations[campaignId][donor];
    }
} 