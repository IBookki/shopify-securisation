import express from "express";
import cors from "cors";
import helmet from "helmet";
import healthRoute from "./routes/health.route.js";
import authRoute from "./routes/auth.route.js";
import userRoute from "./routes/user.route.js";
import productRoute from "./routes/product.route.js";
import apikeyRoute from "./routes/apikey.route.js";
import webhookRoute from "./routes/webhook.route.js";

const app = express();


app.use("/", webhookRoute);

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use("/", productRoute);
app.use("/auth", authRoute);
app.use("/", healthRoute);
app.use("/", userRoute);
app.use("/", apikeyRoute);

export default app;
