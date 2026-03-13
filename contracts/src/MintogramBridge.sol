// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@layerzerolabs/solidity-examples/contracts/token/oft/v2/OFTV2.sol";

/**
 * @title MintogramBridge
 * @notice Cross-chain OFT (Omnichain Fungible Token) using LayerZero.
 *         Deploy this on EACH chain you want to bridge between.
 *         Then call setTrustedRemote() to link them together.
 *
 * How it works:
 *  1. User calls sendFrom() with destination chainId + amount
 *  2. LayerZero relayer picks up the message
 *  3. On the destination chain, tokens are minted to the recipient
 *
 * Deployment order:
 *  1. Deploy MintogramBridge on Chain A (e.g. Ethereum)
 *  2. Deploy MintogramBridge on Chain B (e.g. Polygon)
 *  3. Call setTrustedRemote(chainB_lzId, chainB_address) on Chain A
 *  4. Call setTrustedRemote(chainA_lzId, chainA_address) on Chain B
 */
contract MintogramBridge is OFTV2 {
    constructor(
        string  memory name_,
        string  memory symbol_,
        uint8   sharedDecimals_,
        address lzEndpoint_
    ) OFTV2(name_, symbol_, sharedDecimals_, lzEndpoint_) {}

    /**
     * @notice Bridge tokens cross-chain.
     * @param dstChainId  LayerZero destination chain ID
     * @param toAddress   Recipient address (abi-encoded as bytes32)
     * @param amount      Amount of tokens to bridge
     * @param refundAddr  Address to refund excess native fee
     */
    function bridge(
        uint16  dstChainId,
        bytes32 toAddress,
        uint256 amount,
        address payable refundAddr
    ) external payable {
        bytes memory adapterParams = abi.encodePacked(uint16(1), uint256(200000));
        _send(
            msg.sender,
            dstChainId,
            abi.encodePacked(toAddress),
            amount,
            refundAddr,
            address(0),
            adapterParams
        );
    }

    /**
     * @notice Estimate LayerZero native fee for a bridge tx.
     */
    function estimateFee(
        uint16  dstChainId,
        bytes32 toAddress,
        uint256 amount
    ) external view returns (uint256 nativeFee) {
        bytes memory adapterParams = abi.encodePacked(uint16(1), uint256(200000));
        (nativeFee,) = estimateSendFee(
            dstChainId,
            abi.encodePacked(toAddress),
            amount,
            false,
            adapterParams
        );
    }
}
