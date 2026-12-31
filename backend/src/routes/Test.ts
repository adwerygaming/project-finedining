import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";

export default {
    /**
     * @openapi
     * /test:
     *   get:
     *     summary: Check test
     *     responses:
     *       200:
     *         description: Server is up
     */
    GET: async (req, res): Promise<Response> => {
        return res.json({ message: "you are " });
    }
} satisfies RouteLayout;
