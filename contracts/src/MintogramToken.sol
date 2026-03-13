// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MintogramToken
 * @notice Configurable ERC-20 deployed by the Mintogram platform.
 *         Supports optional mint, burn, and pause features.
 */
contract MintogramToken is ERC20, ERC20Burnable, ERC20Pausable, Ownable {
    uint8 private _decimals;
    bool  public  mintable;
    bool  public  pausable;

    event TokenDeployed(
        address indexed tokenAddress,
        address indexed owner,
        string  name,
        string  symbol,
        uint256 totalSupply,
        uint8   decimals
    );

    constructor(
        string  memory name_,
        string  memory symbol_,
        uint256 totalSupply_,
        uint8   decimals_,
        bool    mintable_,
        bool    pausable_,
        address owner_
    ) ERC20(name_, symbol_) Ownable(owner_) {
        _decimals = decimals_;
        mintable  = mintable_;
        pausable  = pausable_;

        _mint(owner_, totalSupply_ * 10 ** decimals_);

        emit TokenDeployed(address(this), owner_, name_, symbol_, totalSupply_, decimals_);
    }

    function decimals() public view override returns (uint8) {
        return _decimals;
    }

    /// @notice Mint additional tokens (only if mintable was enabled)
    function mint(address to, uint256 amount) external onlyOwner {
        require(mintable, "MintogramToken: minting disabled");
        _mint(to, amount);
    }

    /// @notice Pause all transfers (only if pausable was enabled)
    function pause() external onlyOwner {
        require(pausable, "MintogramToken: pause disabled");
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    // Required override for ERC20Pausable
    function _update(address from, address to, uint256 value)
        internal override(ERC20, ERC20Pausable)
    {
        super._update(from, to, value);
    }
}
