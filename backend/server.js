import express from "express";
import cors from "cors";
import db from "./db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import orders from "./orders.js";
import { verifyToken, verifyAdmin } from "./middleware.js";
const app = express();



app.use(cors());
app.use(express.json());//for orders
app.use("/orders", orders);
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


// Admin access it role is to provide a secure endpoint that only authenticated users with an administrator role can access.
app.get("/admin", verifyToken, verifyAdmin, (req, res) => {

    res.json({
        message: "Welcome to the Admin Dashboard"
    });

});


// Validate product information it role is to ensure that the product data received from the frontend meets specific criteria before being processed or stored in the database. It checks for required fields, valid data types, and acceptable value ranges, returning error messages if any validation fails.
function validateProduct(product) {

    const { name, price, stock, image, type } = product;

    if (typeof name !== "string" || !name.trim() ||
        typeof image !== "string" || !image.trim() ||
        typeof type !== "string" || !type.trim()) {

        return "Please fill all required fields";
    }

    if (price === undefined || price === null ||
        String(price).trim() === "" ||
        !Number.isFinite(Number(price)) ||
        Number(price) < 0) {

        return "Invalid product price";
    }

    if (stock === undefined || stock === null ||
        String(stock).trim() === "" ||
        !Number.isInteger(Number(stock)) ||
        Number(stock) < 0) {

        return "Invalid stock quantity";
    }

    return null;
}


// Add a new product its role is to 
app.post("/products", verifyToken, verifyAdmin,
    async (req, res) => {

    const product = req.body || {};

    const error = validateProduct(product);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const { name, description, price, image,
            stock, tag, type } = product;

    try {

        const result = await db.query(
            `INSERT INTO products
            (name, description, price, image, stock, tag, type)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [name, description, price, image, stock, tag, type]
        );

        res.status(201).json({
            message: "Product added successfully",
            product: result.rows[0]
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Error adding product"
        });
    }
});


// Update an existing product its role is 
app.put("/products/:id", verifyToken, verifyAdmin,
    async (req, res) => {

    const id = req.params.id;

    const product = req.body || {};

    const error = validateProduct(product);

    if (error) {
        return res.status(400).json({ message: error });
    }

    const { name, description, price, image,
            stock, tag, type } = product;

    try {

        const result = await db.query(
            `UPDATE products
             SET name = $1,
                 description = $2,
                 price = $3,
                 image = $4,
                 stock = $5,
                 tag = $6,
                 type = $7
             WHERE id = $8
             RETURNING *`,
            [name, description, price, image,
             stock, tag, type, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product updated successfully",
            product: result.rows[0]
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Error updating product"
        });
    }
});

// Delete a product
app.delete("/products/:id", verifyToken, verifyAdmin,
    async (req, res) => {

    const id = req.params.id;

    try {

        const result = await db.query(
            "DELETE FROM products WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product deleted successfully"
        });

    } catch (err) {

        if (err.code === "23503") {
            return res.status(409).json({
                message: "Product is linked to orders or reviews"
            });
        }

        console.log(err);

        res.status(500).json({
            message: "Error deleting product"
        });
    }
});


// Save contact messages
app.post("/messages", async (req, res) => {

    const { name, email, message } = req.body || {};

    if (typeof name !== "string" ||
        typeof email !== "string" ||
        typeof message !== "string" ||
        !name.trim() || !email.trim() || !message.trim()) {

        return res.status(400).json({
            message: "All fields are required"
        });
    }

    if (name.trim().length > 100 ||
        email.trim().length > 150 ||
        message.trim().length > 2000) {

        return res.status(400).json({
            message: "Please check the length of your inputs"
        });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({
            message: "Invalid email address"
        });
    }

    try {

        await db.query(
            `INSERT INTO messages (name, email, message)
             VALUES ($1, $2, $3)`,
            [name.trim(), email.trim(), message.trim()]
        );

        res.status(201).json({
            message: "Message sent successfully"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Error sending message"
        });
    }
});

app.listen(process.env.PORT, () => {
    console.log("Server running on port 5000");
});


// Login API its role is to authenticate users by verifying their email and password. 
// It checks if the provided credentials match an existing user in the PostgreSQL database. 
// If successful, it generates a JSON Web Token (JWT) for session management 
// and returns user details along with the token. If authentication fails,
//  it returns appropriate error messages.
app.post("/login", async (req, res) => {

    const { email, password } = req.body || {};

    // Check required fields
    if (typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() || !password) {

        return res.status(400).json({
            message: "All fields are required"
        });
    }

    try {

        // Find user by email
        const result = await db.query(
            "SELECT * FROM users WHERE email = $1",//SELECT * FROM users Searches for the registered user.
            [email.trim().toLowerCase()]
        );

        // Check if user exists
        if (result.rows.length === 0) {//result.rows.length	Checks if the user exists in the database.
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const user = result.rows[0];//result.rows[0]	Retrieves the matching user.

        // Check password
        const isMatch = await bcrypt.compare(
            password,
            user.password_hash
        );//bcrypt.compare()	Checks the entered password against the stored hash.

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });//401	Invalid login credentials.
        }

        // Generate token   jwt.sign()	Generates an authentication token.
        const token = jwt.sign(
            { id: user.id, role: user.role },//user.role	Identifies whether the user is a customer or admin.
            process.env.JWT_SECRET,
            { expiresIn: "1h" }//"expiresIn: ""1h"""	Makes the token expire after one hour.
        );

        // Send response
        res.json({
            message: "Login successful",
            token: token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Server error"
        });
    }
});



//sign up API its role is to create a new user account in the database.
//  It receives the user's name, email, and password from the frontend, 
// validates the input, hashes the password for security,
//  and inserts the new user into the PostgreSQL database. 
// If successful, it returns a success message; if there are errors 
// (like missing fields, weak password, or duplicate email), 
// it returns appropriate error messages.

app.post("/signup", async (req, res) => {//app.post()	Receives data from the frontend.

    const { name, email, password } = req.body || {};//req.body	Contains the information entered by the user.

    if (typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !name.trim() || !email.trim() || !password) {

        return res.status(400).json({
            message: "All fields are required"
        });
    }

    if (password.length < 8) {
        return res.status(400).json({//400	Invalid information.
            message: "Password must contain at least 8 characters"
        });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({
        message: "Invalid email address"
    });
}

    try {

        const hashedPassword = await bcrypt.hash(password, 10);//bcrypt.hash()	Converts the password into a protected hash.
        //10	The bcrypt cost factor.

        await db.query(
            "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)",//INSERT INTO	Adds a new user to PostgreSQL.
            [name.trim(), email.trim().toLowerCase(), hashedPassword]//$1, $2, $3	Safely pass values into the SQL query.
        );

        res.status(201).json({//201	Account created successfully.
            message: "Account created successfully"
        });

    } catch (err) {

        if (err.code === "23505") {
            return res.status(409).json({//409	Email already exists.
                message: "Email already exists"
            });
        }

        console.log(err);

        res.status(500).json({//500	Internal server error.
            message: "Server error"
        });
    }
});