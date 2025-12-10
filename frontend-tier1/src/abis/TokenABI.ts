/**
 * TOKEN CONFIGURATION
 * 
 * This file contains the essential information needed to interact with your smart contract.
 * 
 * 1. TOKEN_ADDRESS: The unique identifier for your contract on the blockchain.
 *    Think of this like a website domain or an API endpoint.
 */
export const TOKEN_ADDRESS = '0x65D9921Cd868bFA98a037a988bF3408F8e09097a';

/**
 * 2. TOKEN_ABI (Application Binary Interface):
 *    The ABI is a JSON array that describes how to interact with the contract.
 *    It tells our frontend code:
 *    - What functions are available (e.g., 'transfer', 'balanceOf')
 *    - What arguments they take (e.g., 'address', 'uint256')
 *    - What they return
 * 
 *    Without the ABI, our JavaScript code wouldn't know how to format the data
 *    to send to the blockchain.
 */
export const TOKEN_ABI = [
	// --- VIEW FUNCTIONS (Read-only, Free) ---
	// These functions just read data from the blockchain. They don't cost gas.

	"function name() view returns (string)",
	"function symbol() view returns (string)",
	"function decimals() view returns (uint8)",
	"function totalSupply() view returns (uint256)",
	"function balanceOf(address owner) view returns (uint256)",
	"function allowance(address owner, address spender) view returns (uint256)",

	// --- STATE-CHANGING FUNCTIONS (Write, Costs Gas) ---
	// These functions modify the blockchain state. They require a transaction and gas fees.

	"function transfer(address to, uint256 amount) returns (bool)",
	"function approve(address spender, uint256 amount) returns (bool)",
	"function transferFrom(address from, address to, uint256 amount) returns (bool)",

	// --- EVENTS ---
	// Events allow us to listen for specific actions happening on the contract.
	"event Transfer(address indexed from, address indexed to, uint256 amount)",
	"event Approval(address indexed owner, address indexed spender, uint256 amount)",

	// --- CUSTOM FUNCTIONS ---
	// This is the specific mint function for your token.
	"function mint(address to, uint256 amount)",

	// Check who owns the contract
	"function owner() view returns (address)"
];
