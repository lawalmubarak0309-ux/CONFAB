import jwt from "jsonwebtoken";
import { UserSession } from "../models/index.js";

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please log in."
            });
        }

        const token = authHeader.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication token is missing"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (!decoded.id || !decoded.sessionId) {
            return res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
        }

        const session = await UserSession.findOne({
            where: {
                id: decoded.sessionId,
                userId: decoded.id,
                revokedAt: null
            }
        });

        if (!session || session.expiresAt <= new Date()) {
            return res.status(401).json({
                success: false,
                message: "Your session has expired. Please log in again."
            });
        }

        req.user = {
            id: decoded.id,
            sessionId: decoded.sessionId
        };

        next();

    } catch (error) {
        console.error("Authentication error:", error);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token"
        });
    }
};

export default authMiddleware;