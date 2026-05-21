import fsPromises from "fs/promises";
import { GenericManager } from "./GenericManager.js";

class UsersManager extends GenericManager {
    constructor(filePath) {
        super(filePath);
    }

    async getusers() {
        const data = await fsPromises.readFile(this.filePath, { encoding: "utf-8" });
        return JSON.parse(data);
    }

    async addUser(user) {
        const users = await this.getusers();
        users.push(user);
        await fsPromises.writeFile(this.filePath, JSON.stringify(users, null, 2), { encoding: "utf-8" });
        return users;
    }

    async updateUserById(id, update) {
        const users = await this.getusers();
        const index = users.findIndex(u => u.id === id);
        if (index === -1) throw new Error("Usuario no encontrado");
        users[index] = { ...users[index], ...update };
        await fsPromises.writeFile(this.filePath, JSON.stringify(users, null, 2), { encoding: "utf-8" });
        return users[index];
    }

    async deleteUserById(id) {
        const users = await this.getusers();
        const index = users.findIndex(u => u.id === id);
        if (index === -1) throw new Error("Usuario no encontrado");
        users.splice(index, 1);
        await fsPromises.writeFile(this.filePath, JSON.stringify(users, null, 2), { encoding: "utf-8" });
        return users;
    }
}

export default new UsersManager("users.json");
