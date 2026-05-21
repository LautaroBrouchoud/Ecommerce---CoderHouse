import { Router } from "express";
import { productsModel } from "../models/productsModel.js";
import { uploader } from "../utils.js";

const router = Router();

// GET /api/products?limit=10&page=1&query=categoria&sort=asc
router.get("/", async (req, res, next) => {
    try {
        let { limit = 10, page = 1, query, sort } = req.query;

        limit = parseInt(limit);
        page = parseInt(page);

        // Filtro por categoría o disponibilidad
        const filter = {};
        if (query) {
            if (query === "true" || query === "false") {
                filter.status = query === "true";
            } else {
                filter.category = { $regex: query, $options: "i" };
            }
        }

        // Orden por precio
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

        // Construir links de paginación
        const baseUrl = `/api/products?limit=${limit}${query ? `&query=${query}` : ""}${sort ? `&sort=${sort}` : ""}`;

        res.status(200).json({
            status: "success",
            payload: result.docs,
            totalPages: result.totalPages,
            prevPage: result.prevPage,
            nextPage: result.nextPage,
            page: result.page,
            hasPrevPage: result.hasPrevPage,
            hasNextPage: result.hasNextPage,
            prevLink: result.hasPrevPage ? `${baseUrl}&page=${result.prevPage}` : null,
            nextLink: result.hasNextPage ? `${baseUrl}&page=${result.nextPage}` : null
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/products/:pid
router.get("/:pid", async (req, res, next) => {
    try {
        const { pid } = req.params;
        const product = await productsModel.findById(pid).lean();
        if (!product) return res.status(404).json({ status: "error", error: "Producto no encontrado" });
        res.status(200).json({ status: "success", payload: product });
    } catch (error) {
        next(error);
    }
});

// POST /api/products
router.post("/", uploader.single("imagen"), async (req, res, next) => {
    try {
        const product = req.body;
        if (req.file) product.thumbnails = [req.file.path];

        const newProduct = await productsModel.create(product);

        // Emitir evento WebSocket para actualización en tiempo real
        const io = req.app.get("io");
        const allProducts = await productsModel.find({}).lean();
        io.emit("updatedProducts", allProducts);

        res.status(201).json({ status: "success", message: "Producto creado", payload: newProduct });
    } catch (error) {
        next(error);
    }
});

// PUT /api/products/:pid
router.put("/:pid", async (req, res, next) => {
    try {
        const { pid } = req.params;
        const { _id, ...updateData } = req.body; // No permitir modificar el ID

        const updatedProduct = await productsModel.findByIdAndUpdate(pid, updateData, { new: true });
        if (!updatedProduct) return res.status(404).json({ status: "error", error: "Producto no encontrado" });

        // Emitir evento WebSocket
        const io = req.app.get("io");
        const allProducts = await productsModel.find({}).lean();
        io.emit("updatedProducts", allProducts);

        res.status(200).json({ status: "success", message: "Producto actualizado", payload: updatedProduct });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/products/:pid
router.delete("/:pid", async (req, res, next) => {
    try {
        const { pid } = req.params;
        const deletedProduct = await productsModel.findByIdAndDelete(pid);
        if (!deletedProduct) return res.status(404).json({ status: "error", error: "Producto no encontrado" });

        // Emitir evento WebSocket
        const io = req.app.get("io");
        const allProducts = await productsModel.find({}).lean();
        io.emit("updatedProducts", allProducts);

        res.status(200).json({ status: "success", message: "Producto eliminado", payload: deletedProduct });
    } catch (error) {
        next(error);
    }
});

export default router;
