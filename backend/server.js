import express from "express";
import cors from "cors";
import db from "./db.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("Server is running");
});

app.get("/products", async (req, res) => {
    try {
        const result = await db.query("SELECT * FROM products");
        res.json(result.rows);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Database error" });
    }
});

app.listen(process.env.PORT, () => {
    console.log("Server running on port 5000");
});