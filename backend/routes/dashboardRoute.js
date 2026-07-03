import express from 'express';

import { getDashboardOverview } from '../controllers/dashboardController.js';
import authMiddleware from '../middleware/auth.js';

// console.log("authMiddleware:", typeof authMiddleware);
// console.log("getDashboardOverview:", typeof getDashboardOverview);

const dashboardRouter = express.Router();

dashboardRouter.get("/", authMiddleware, getDashboardOverview);
// dashboardRouter.get("/", (req, res) => {
//   res.send("Dashboard route working");
// });

export default dashboardRouter;
