import { useState, useEffect, useCallback } from 'react';
import type { WalletState } from '../types';
import { weiToEth } from '../utils/formatters';

export const useWallet = () => {
    const [wallet, setWallet] = useState<WalletState>({
        address: null,
        balance: null,
        chainId: null,
        isConnecting: false,
    });
    const [error, setError] = useState<string | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const clearError = useCallback(() => setError(null), []);

    const connectWallet = useCallback(async () => {
        setError(null);
        setWallet(prev => ({ ...prev, isConnecting: true }));

        try {
            if (!window.ethereum) {
                throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
            }

            // Create a timeout promise to handle cases where the wallet extension hangs
            const connectionTimeout = new Promise<never>((_, reject) => {
                setTimeout(() => {
                    reject(new Error('Connection request timed out. Please try again.'));
                }, 10000); // 10 second timeout
            });

            const accounts = await Promise.race([
                window.ethereum.request({
                    method: 'eth_requestAccounts',
                }),
                connectionTimeout
            ]) as string[];

            if (!accounts || accounts.length === 0) {
                throw new Error('No accounts found. Please check your wallet.');
            }

            const address = accounts[0];

            const balanceHex = await window.ethereum.request({
                method: 'eth_getBalance',
                params: [address, 'latest'],
            }) as string;

            const balanceWei = parseInt(balanceHex, 16).toString();
            const balanceEth = weiToEth(balanceWei);

            const chainIdHex = await window.ethereum.request({
                method: 'eth_chainId',
            }) as string;
            const chainId = parseInt(chainIdHex, 16);

            setWallet({
                address,
                balance: balanceEth,
                chainId,
                isConnecting: false,
            });

            return { address, chainId }; // Return data for chaining

        } catch (err: any) {
            console.error('Wallet connection error:', err);
            if (err.code === 4001) {
                setError('Connection rejected. Please approve the connection to continue.');
            } else if (err.message?.includes('MetaMask')) {
                setError(err.message);
            } else {
                setError('Failed to connect wallet. Please try again.');
            }

            setWallet({
                address: null,
                balance: null,
                chainId: null,
                isConnecting: false,
            });
            return null;
        }
    }, []);

    const disconnectWallet = useCallback(() => {
        setWallet({
            address: null,
            balance: null,
            chainId: null,
            isConnecting: false,
        });
        setError(null);
    }, []);

    const refreshBalance = useCallback(async () => {
        if (!wallet.address) return;

        setIsRefreshing(true);
        setError(null);

        try {
            const balanceHex = await window.ethereum!.request({
                method: 'eth_getBalance',
                params: [wallet.address, 'latest'],
            }) as string;

            const balanceWei = parseInt(balanceHex, 16).toString();
            const balanceEth = weiToEth(balanceWei);

            setWallet(prev => ({ ...prev, balance: balanceEth }));
        } catch (err: any) {
            console.error('Refresh error:', err);
            setError('Failed to refresh balance');
        } finally {
            setIsRefreshing(false);
        }
    }, [wallet.address]);

    useEffect(() => {
        if (!window.ethereum) return;

        const handleAccountsChanged = (accounts: string[]) => {
            if (accounts.length === 0) {
                disconnectWallet();
            } else if (accounts[0] !== wallet.address) {
                connectWallet();
            }
        };

        const handleChainChanged = () => {
            window.location.reload();
        };

        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);

        return () => {
            if (window.ethereum) {
                window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
                window.ethereum.removeListener('chainChanged', handleChainChanged);
            }
        };
    }, [wallet.address, connectWallet, disconnectWallet]);

    return {
        wallet,
        error,
        isRefreshing,
        connectWallet,
        disconnectWallet,
        refreshBalance,
        clearError
    };
};
