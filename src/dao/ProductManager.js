import fs from "fs/promises";
import { GenericManager } from "./GenericManager.js";

class ProductManager extends GenericManager {
    constructor(filePath) {
        super(filePath);
    }

    async getProducts() {
        const data = await fs.readFile(this.filePath, { encoding: "utf-8" });
        return JSON.parse(data);
    }

    async getProductById(pid) {
        const products = await this.getProducts();
        return products.find(p => p.id == pid);
    }

    async createProduct(product) {
        const products = await this.getProducts();
        product.id = products.length === 0 ? 1 : products[products.length - 1].id + 1;
        products.push(product);
        await fs.writeFile(this.filePath, JSON.stringify(products, null, 2), { encoding: "utf-8" });
        return product;
    }

    async updateProductById(pid, updatedData) {
        const products = await this.getProducts();
        const index = products.findIndex(p => p.id == pid);
        if (index === -1) throw new Error("Producto no encontrado");
        products[index] = { ...updatedData, id: parseInt(pid) };
        await fs.writeFile(this.filePath, JSON.stringify(products, null, 2), { encoding: "utf-8" });
        return products[index];
    }

    async deleteProductById(pid) {
        const products = await this.getProducts();
        const product = products.find(p => p.id == pid);
        if (!product) throw new Error("Producto no encontrado");
        const filtered = products.filter(p => p.id != pid);
        await fs.writeFile(this.filePath, JSON.stringify(filtered, null, 2), { encoding: "utf-8" });
        return product;
    }
}

export default new ProductManager("products.json");
