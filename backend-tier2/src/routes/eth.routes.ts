import { Router } from 'express';
import { createApiController } from '../controllers/eth.controller';
import { type EthereumServiceType } from '../services/ethereum.service';
import { type DatabaseServiceType } from '../services/database.service';

export const createEthRoutes = (ethereumService: EthereumServiceType, db: DatabaseServiceType): Router => {
    const router = Router();
    const controller = createApiController(ethereumService, db);

    router.get('/health', controller.healthCheck);
    router.get('/eth/account/:address', controller.getAccountData);
    router.get('/eth/account/:address/history', controller.getBalanceHistory);

    return router;
};
