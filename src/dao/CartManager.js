import fs from "fs/promises";
import { GenericManager } from "./GenericManager.js";

export default class CartManager extends GenericManager {
    constructor(filePath) {
        super(filePath);
    }

    async #getCarts() {
        const data = await fs.readFile(this.filePath, { encoding: "utf-8" });
        return JSON.parse(data);
    }

    async createCart() {
        const carts = await this.#getCarts();
        const id = carts.length === 0 ? 1 : carts[carts.length - 1].id + 1;
        const newCart = { id, products: [] };
        carts.push(newCart);
        await fs.writeFile(this.filePath, JSON.stringify(carts, null, 2), { encoding: "utf-8" });
        return newCart;
    }

    async getCartById(cid) {
        const carts = await this.#getCarts();
        return carts.find(c => c.id == cid);
    }

    async addProductToCart(cid, pid) {
        const carts = await this.#getCarts();
        const cartIndex = carts.findIndex(c => c.id == cid);
        if (cartIndex === -1) throw new Error("Carrito no encontrado");

        const productIndex = carts[cartIndex].products.findIndex(p => p.id == pid);
        if (productIndex === -1) carts[cartIndex].products.push({ id: parseInt(pid), quantity: 1 });
        else carts[cartIndex].products[productIndex].quantity += 1;

        await fs.writeFile(this.filePath, JSON.stringify(carts, null, 2), { encoding: "utf-8" });
        return carts[cartIndex];
    }
}
