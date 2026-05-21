import fs from "fs";
import { __dirname } from "../utils.js";

export class GenericManager {
    constructor(path) {
        this.filePath = `${__dirname}/dao/data/${path}`;
        if (!fs.existsSync(this.filePath)) {
            fs.mkdirSync(__dirname + "/dao/data", { recursive: true });
            fs.writeFileSync(this.filePath, JSON.stringify([]), { encoding: "utf-8" });
        }
    }
}
