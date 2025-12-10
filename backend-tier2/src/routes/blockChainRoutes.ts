import { Router, type Request, type Response } from "express";
import { getBalance, getBlockNumber, getGasPrice } from "../services/ethersProviderService.js";
import { ethers } from "ethers";

const router: Router = Router();

// Get wallet info:
router.get('/wallet-info/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params

    if (!ethers.isAddress(address)) {
      return res.status(400).json({ error: "Invalid Ethereum address" })
    }
    const balance = await getBalance(address, true)
    const blockNumber = await getBlockNumber();
    const gasPrice = await getGasPrice();
    console.log("===========================")

    res.json({
      balance,
      blockNumber,
      gasPrice
    })

  } catch (error) {
    res.status(500).json({ error: (error as Error).message })
  }
})

// Get current block nubmer
router.get('/block-number', async (_: Request, res: Response) => {
  try {
    const blockNumber = await getBlockNumber();
    res.json({ blockNumber })
  } catch (error) {
    res.status(500).json({ error: (error as Error).message })
  }
})

// Get wallet balance or given address
router.get('/wallet-balance/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params

    if (!ethers.isAddress(address)) {
      return res.status(400).json({ error: "Invalid Ethereum address" })
    }

    const balance = await getBalance(address)
    res.json({ address, balance })
  } catch (error) {
    res.status(500).json({ error: (error as Error).message })
  }
});

router.get('/wallet-balance-history/:address', async (req, res) => {
  const { address } = req.params
  const { getBalanceHistory } = await import('./../services/databaseService.js');
  try {
    const balanceHistory = await getBalanceHistory(address)

    res.json({ data: balanceHistory })
  } catch (error) {
    res.status(500).json({ error: (error as Error).message })
  }
})

router.get('/token-info/:address', async (req: Request, res: Response) => {
  const { address } = req.params;
  if (!ethers.isAddress(address)) {
    return res.status(400).json({ error: "Invalid Ethereum address" })
  }
  const { getTokenInfo } = await import('./../services/ethersProviderService.js');

  try {
    const tokenInfo = await getTokenInfo(address);
    res.json({ tokenInfo })
  } catch (error) {
    console.error('Token info error:', error)
    res.status(500).json({ error: (error as Error).message })
  }
})

export default router