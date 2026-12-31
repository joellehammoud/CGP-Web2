import jwt from "jsonwebtoken";
import db from "./db.js";

// Check if the user is logged in
export function verifyToken(req, res, next) {//verifyToken	Checks whether the user has a valid login token.

    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    const token = authorization.split(" ")[1];

    try {
        //jwt.verify()	Verifies the token and its expiration.
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;//

        next();

    } catch (err) {

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

// Check if the user is an administrator
export async function verifyAdmin(req, res, next) { //verifyAdmin	Checks the user's current role in PostgreSQL.

    try {

        const result = await db.query(
            "SELECT role FROM users WHERE id = $1",
            [req.user.id]
        );

        if (result.rows.length === 0 ||
            result.rows[0].role !== "admin") {

            return res.status(403).json({
                message: "Access denied. Admin only"
            });
        }

        next();

    } catch (err) {

        res.status(500).json({
            message: "Database error"
        });
    }
}