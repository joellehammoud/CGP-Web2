import express from "express";
import cors from "cors";
import db from "./db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { verifyToken, verifyAdmin } from "./middleware.js";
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


// Admin access it role is to provide a secure endpoint that only authenticated users with an administrator role can access.
app.get("/admin", verifyToken, verifyAdmin, (req, res) => {

    res.json({
        message: "Welcome to the Admin Dashboard"
    });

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