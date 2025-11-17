import express from "express";
import { connectMongoDB } from "./mongo";
import rutasAuth from "./routes/auth";
import rutasTienda from "./routes/tienda";
import dotenv from "dotenv";

dotenv.config();

connectMongoDB();

const app = express();
app.use(express.json());
app.use("/api/auth", rutasAuth);
app.use("/api", rutasTienda);




app.listen(3000, () => console.log("El API ha comenzado"));
