import type { RouteLayout } from "@/types/Server.types";
import type { Response } from "express";
import { z } from "zod";

const messageResponseSchema = z.object({
    message: z.string(),
});

export default {
    openapi: {
        GET: {
            summary: "List all individual menus",
            description: "Returns all individual menu items across themes.",
            auth: "none",
            responses: {
                200: {
                    description: "Menu items retrieved",
                    schema: messageResponseSchema,
                },
            },
        },
        POST: {
            summary: "Add menu item to a theme",
            description: "Creates a new menu item assigned to a meal theme.",
            auth: "session",
            responses: {
                200: {
                    description: "Menu item created",
                    schema: messageResponseSchema,
                },
            },
        },
    },
    GET: async (_req, res): Promise<Response> => {
        // TODO: Implement listing all individual menus
        return res.json({ message: "List all individual menus" });
    },
    POST: async (_req, res): Promise<Response> => {
        // TODO: Implement adding a menu item to a theme
        return res.json({ message: "Add menu item to a theme" });
    },
} satisfies RouteLayout;
