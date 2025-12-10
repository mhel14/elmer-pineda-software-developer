import { useState, useCallback, useEffect } from 'react';
import { ethers } from 'ethers';
import { TOKEN_ABI, TOKEN_ADDRESS } from '../abis/TokenABI';

interface TokenInfo {
  balance: string | null
  symbol: string | null
  name: string | null
  totalSupply: string | null
  ownerAddress: string | null
}

export const useToken = (walletAddress: string | null, chainId: number | null) => {
  const [balance, setBalance] = useState<string | null>(null);
  const [symbol, setSymbol] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [totalSupply, setTotalSupply] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState<boolean>(false);

  // track transaction status
  const [isMinting, setIsMinting] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastTx, setLastTx] = useState<{ hash: string; amount: string; type: 'sent' | 'received' | 'minted'; from: string } | null>(null);

  /**
   * HELPER: getProvider
   * 
   * In ethers.js, a 'Provider' is a read-only connection to the blockchain.
   * Use the 'BrowserProvider' to wrap the window.ethereum object injected by MetaMask.
   */
  const getProvider = useCallback(() => {
    if (!window.ethereum) return null;
    return new ethers.BrowserProvider(window.ethereum);
  }, []);

  /**
   * HELPER: getContract
   * 
   * A 'Contract' object in ethers.js is a JavaScript representation of smart contract.
   * It allows to call functions on the contract as if they were normal JS functions.
   * 
   * @param withSigner - If true, create a connection that can WRITE to the blockchain (costs gas).
   *                     If false, create a READ-ONLY connection (free).
   */
  const getContract = useCallback(async (withSigner = false) => {
    const provider = getProvider();
    if (!provider) return null;

    if (withSigner) {
      // A 'Signer' is an abstraction of an Ethereum Account.
      // It can sign messages and transactions and send signed transactions to the network.
      const signer = await provider.getSigner();
      return new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, signer);
    }

    // Read-only contract instance
    return new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, provider);
  }, [getProvider]);

  /**
   * ACTION: fetchTokenInfo
   * 
   * Reads the token info from the backend server.
   */
  const fetchTokenInfo = useCallback(async (signal?: AbortSignal) => {
    if (!walletAddress || !chainId) return;
    setIsFetching(true)
    try {
      const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}api/token-info/${walletAddress}`, { signal });
      const { tokenInfo } = await res.json();
      const {
        balance,
        symbol,
        name,
        totalSupply,
        ownerAddress,
      }: TokenInfo = tokenInfo

      const contract = await getContract();
      if (!contract) return;

      setBalance(balance);
      setSymbol(symbol);
      setName(name);
      if (totalSupply) {
        setTotalSupply(totalSupply);
      }

      // Check if connected wallet is the owner
      if (ownerAddress && typeof ownerAddress === 'string') {
        setIsOwner(ownerAddress.toLowerCase() === walletAddress.toLowerCase());
      }
    } catch (err: any) {
      console.error('Error fetching token info:', err);
    } finally {
      setIsFetching(false)
    }
  }, [walletAddress, chainId, getContract]);

  /**
   * ACTION: mintToken
   * 
   * Sends a transaction to the blockchain to mint new tokens.
   * This requires the user to sign and pay for the transaction.
   */
  const mintToken = useCallback(async (amount: string) => {
    if (!walletAddress) {
      setError('Wallet not connected');
      return false;
    }

    setIsMinting(true);
    setError(null);

    try {
      // Need a signer because minting changes the blockchain state
      const contract = await getContract(true);
      if (!contract) throw new Error('Failed to get contract');

      //Get decimals to ensure we format the amount correctly
      const decimals = await contract.decimals();

      // Convert user input (e.g., "10") to BigInt (e.g., 10000000000000000000n)
      const amountWei = ethers.parseUnits(amount, decimals);

      // Send the transaction
      // This will open MetaMask and ask user to confirm
      const tx = await contract.mint(walletAddress, amountWei);

      // Wait for the transaction to be mined (confirmed)
      const receipt = await tx.wait();

      // v6 uses logs instead of events
      const iface = contract.interface;
      const transferLog = receipt.logs.map((log: { topics: ReadonlyArray<string>; data: string; }) => {
        try {
          return iface.parseLog(log);
        } catch {
          return null;
        }
      }).find((parsed: { name: string; }) => parsed?.name === 'Transfer');
      const from = transferLog.args[0];
      const to = transferLog.args[1];
      const transferedAmount = transferLog.args[2];

      // Check if this event involves user's wallet
      const isIncoming = to?.toLowerCase() === walletAddress.toLowerCase();
      const formattedAmount = ethers.formatUnits(transferedAmount, decimals);
      const isMint = from === ethers.ZeroAddress;

      const txData: { hash: string; amount: string; type: 'sent' | 'received' | 'minted'; from: string } = {
        hash: receipt.hash,
        amount: formattedAmount,
        type: isMint ? 'minted' : (isIncoming ? 'received' : 'sent'),
        from
      };

      await fetchTokenInfo();
      setLastTx(txData);
      return true;
    } catch (err: any) {
      console.error('Minting error:', err);

      // Handle specific error cases
      if (err.code === 'INSUFFICIENT_FUNDS' || err.message?.includes('insufficient funds')) {
        setError('Insufficient ETH to pay for gas fees. Please top up your wallet.');
      } else if (err.code === 'CALL_EXCEPTION' || err.code === 'UNPREDICTABLE_GAS_LIMIT') {
        setError('Minting failed. You likely do not have permission to mint (Only Owner).');
      } else if (err.code === 'ACTION_REJECTED') {
        setError('Transaction rejected by user.');
      } else {
        // Fallback: Try to extract a clean message, or use a generic one
        const errorMessage = err.reason || err.shortMessage || err.message || 'Failed to mint token';
        // Truncate very long error messages to keep UI clean
        setError(errorMessage.length > 100 ? 'Transaction failed. Check console for details.' : errorMessage);
      }
      return false;
    } finally {
      setIsMinting(false);
    }
  }, [walletAddress, getContract, fetchTokenInfo]);

  // Automatically fetch token info when the wallet connects
  useEffect(() => {
    const controller = new AbortController();

    if (walletAddress && chainId) {
      fetchTokenInfo(controller.signal);
    } else {
      setBalance(null);
      setSymbol(null);
      setName(null);
      setTotalSupply(null);
    }

    return () => {
      controller.abort(); // Abort the fetch request on cleanup
    };
  }, [walletAddress, chainId, fetchTokenInfo]);

  // Auto-clear error after 10 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  return {
    balance,
    symbol,
    name,
    totalSupply,
    isOwner,
    isMinting,
    error,
    lastTx,
    mintToken,
    refreshTokenBalance: fetchTokenInfo,
    isFetching,
    clearError: () => setError(null)
  };
};
