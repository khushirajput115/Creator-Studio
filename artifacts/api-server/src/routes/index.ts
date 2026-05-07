import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import creatorRouter from "./creator";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(creatorRouter);

export default router;
