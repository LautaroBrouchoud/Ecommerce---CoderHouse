import { Router } from "express";
import { productsModel } from "../models/productsModel.js";
import { cartsModel } from "../models/cartsModel.js";

const router = Router();

// Home
router.get("/", (req, res) => {
    res.render("index", {
        titulo: "E-Commerce Backend",
        mensaje: "Bienvenido al e-commerce",
        condicion: true
    });
});

// Listado de productos con paginación
router.get("/products", async (req, res, next) => {
    try {
        let { limit = 10, page = 1, query, sort } = req.query;
        limit = parseInt(limit);
        page = parseInt(page);

        const filter = {};
        if (query) {
            if (query === "true" || query === "false") {
                filter.status = query === "true";
            } else {
                filter.category = { $regex: query, $options: "i" };
            }
        }

        const sortOption = {};
        if (sort === "asc") sortOption.price = 1;
        else if (sort === "desc") sortOption.price = -1;

        const options = {
            limit,
            page,
            sort: Object.keys(sortOption).length ? sortOption : undefined,
            lean: true
        };

        const result = await productsModel.paginate(filter, options);

        const pages = [];
        for (let i = 1; i <= result.totalPages; i++) pages.push(i);

        res.render("products", {
            products: result.docs,
            totalPages: result.totalPages,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            page: result.page,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            query: query || "",
            sort: sort || "",
            limit,
            pages,
            style: "/css/products.css"
        });
    } catch (error) {
        next(error);
    }
});

// Formulario para crear producto (tiempo real)
router.get("/products/create", (req, res) => {
    res.render("products-form");
});

// Vista de detalle de producto
router.get("/products/:pid", async (req, res, next) => {
    try {
        const { pid } = req.params;
        const product = await productsModel.findById(pid).lean();
        if (!product) return res.status(404).render("error", { message: "Producto no encontrado" });
        res.render("product-detail", { product });
    } catch (error) {
        next(error);
    }
});



// Vista de un carrito
router.get("/carts/:cid", async (req, res, next) => {
    try {
        const { cid } = req.params;
        const cart = await cartsModel.findById(cid).populate("products.product").lean();
        if (!cart) return res.status(404).render("error", { message: "Carrito no encontrado" });

        const total = cart.products.reduce((acc, item) => {
            return acc + (item.product?.price || 0) * item.quantity;
        }, 0);

        res.render("cart", { cart, total, cid });
    } catch (error) {
        next(error);
    }
});

export default router;
