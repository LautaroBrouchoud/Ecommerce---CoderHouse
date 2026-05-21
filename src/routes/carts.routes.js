import { Router } from "express";
import { cartsModel } from "../models/cartsModel.js";
import { productsModel } from "../models/productsModel.js";

const router = Router();

// POST /api/carts - Crear carrito
router.post("/", async (req, res, next) => {
    try {
        const newCart = await cartsModel.create({ products: [] });
        res.status(201).json({ status: "success", message: "Carrito creado", payload: newCart });
    } catch (error) {
        next(error);
    }
});

// GET /api/carts/:cid - Ver carrito con productos populados
router.get("/:cid", async (req, res, next) => {
    try {
        const { cid } = req.params;
        const cart = await cartsModel.findById(cid).populate("products.product");
        if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });
        res.status(200).json({ status: "success", payload: cart });
    } catch (error) {
        next(error);
    }
});

// POST /api/carts/:cid/products/:pid - Agregar producto al carrito
router.post("/:cid/products/:pid", async (req, res, next) => {
    try {
        const { cid, pid } = req.params;

        const requiredProduct = await productsModel.findById(pid);
        if (!requiredProduct) return res.status(404).json({ status: "error", error: "Producto no encontrado" });

        const requiredCart = await cartsModel.findById(cid);
        if (!requiredCart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

        // Si ya existe el producto en el carrito, incrementar cantidad
        const productIndex = requiredCart.products.findIndex(
            (p) => p.product.toString() === pid
        );

        if (productIndex === -1) {
            requiredCart.products.push({ product: pid, quantity: 1 });
        } else {
            requiredCart.products[productIndex].quantity += 1;
        }

        const updatedCart = await requiredCart.save();
        res.status(200).json({ status: "success", message: "Producto agregado al carrito", payload: updatedCart });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/carts/:cid/products/:pid - Eliminar un producto del carrito
router.delete("/:cid/products/:pid", async (req, res, next) => {
    try {
        const { cid, pid } = req.params;

        const cart = await cartsModel.findById(cid);
        if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

        cart.products = cart.products.filter(
            (p) => p.product.toString() !== pid
        );

        const updatedCart = await cart.save();
        res.status(200).json({ status: "success", message: "Producto eliminado del carrito", payload: updatedCart });
    } catch (error) {
        next(error);
    }
});

// PUT /api/carts/:cid - Reemplazar todos los productos del carrito
router.put("/:cid", async (req, res, next) => {
    try {
        const { cid } = req.params;
        const { products } = req.body; // Array de { product: id, quantity: n }

        const updatedCart = await cartsModel.findByIdAndUpdate(
            cid,
            { products },
            { new: true }
        );
        if (!updatedCart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

        res.status(200).json({ status: "success", message: "Carrito actualizado", payload: updatedCart });
    } catch (error) {
        next(error);
    }
});

// PUT /api/carts/:cid/products/:pid - Actualizar cantidad de un producto
router.put("/:cid/products/:pid", async (req, res, next) => {
    try {
        const { cid, pid } = req.params;
        const { quantity } = req.body;

        if (!quantity || quantity < 1) {
            return res.status(400).json({ status: "error", error: "La cantidad debe ser mayor a 0" });
        }

        const cart = await cartsModel.findById(cid);
        if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

        const productIndex = cart.products.findIndex(
            (p) => p.product.toString() === pid
        );

        if (productIndex === -1) {
            return res.status(404).json({ status: "error", error: "Producto no encontrado en el carrito" });
        }

        cart.products[productIndex].quantity = quantity;
        const updatedCart = await cart.save();

        res.status(200).json({ status: "success", message: "Cantidad actualizada", payload: updatedCart });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/carts/:cid - Vaciar carrito
router.delete("/:cid", async (req, res, next) => {
    try {
        const { cid } = req.params;

        const cart = await cartsModel.findById(cid);
        if (!cart) return res.status(404).json({ status: "error", error: "Carrito no encontrado" });

        cart.products = [];
        const updatedCart = await cart.save();

        res.status(200).json({ status: "success", message: "Carrito vaciado", payload: updatedCart });
    } catch (error) {
        next(error);
    }
});

export default router;
