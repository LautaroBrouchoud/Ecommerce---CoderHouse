import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { __dirname } from "./utils.js";
import handlebars from "express-handlebars";
import { connect } from "mongoose";
import 'dotenv/config';
import productsRouter from "./routes/products.routes.js";
import cartsRouter from "./routes/carts.routes.js";
import viewsRouter from "./routes/views.routes.js";

const app = express();
const httpServer = createServer(app);
export const io = new Server(httpServer);

// Middlewares globales
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname + "/public"));

// Handlebars
app.engine("handlebars", handlebars.engine({
    partialsDir: __dirname + "/views/partials",
    helpers: {
        stockAvailable: (stock) => stock > 0,
        eq: (a, b) => a === b,
        add: (a, b) => a + b,
        subtract: (a, b) => a - b,
        range: (start, end) => {
            const arr = [];
            for (let i = start; i <= end; i++) arr.push(i);
            return arr;
        }
    }
}));
app.set("view engine", "handlebars");
app.set("views", __dirname + "/views");

// Pasar io a los routers via app
app.set("io", io);

// Rutas
app.use("/", viewsRouter);
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);

// WebSocket
io.on("connection", (socket) => {
    console.log("Cliente conectado:", socket.id);

    socket.on("disconnect", () => {
        console.log("Cliente desconectado:", socket.id);
    });
});

// Middleware de errores
app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).json({ status: "error", error: error.message });
});

// Servidor
httpServer.listen(process.env.PORT, async () => {
    console.log(`Servidor corriendo en el puerto ${process.env.PORT}`);
    try {
        await connect(process.env.MONGODB_URI);
        console.log("Conectado a MongoDB - DB: ecommerce");
    } catch (error) {
        console.error("Error al conectar a MongoDB:", error);
    }
});
