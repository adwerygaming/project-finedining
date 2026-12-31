import { type Request, type Response } from 'express';
import { z } from 'zod';

export type RouteMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface MethodOpenApi {
  summary?: string;
  description?: string;
  tags?: string[];
  /** 'session' adds cookieAuth + bearerAuth security; 'none' marks the endpoint public */
  auth?: 'session' | 'none';
  requestBody?: z.ZodType;
  query?: z.ZodType;
  params?: Record<string, { description?: string; example?: string }>;
  responses?: Record<number, { description: string; schema?: z.ZodType }>;
}

export interface RouteLayout {
  requiresAuth?: boolean;
  openapi?: Partial<Record<RouteMethod, MethodOpenApi>>;
  GET?: (req: Request, res: Response) => Promise<Response>;
  POST?: (req: Request, res: Response) => Promise<Response>;
  PUT?: (req: Request, res: Response) => Promise<Response>;
  PATCH?: (req: Request, res: Response) => Promise<Response>;
  DELETE?: (req: Request, res: Response) => Promise<Response>;
}

export const ErrorCode = z.enum([
  "UNAUTHORIZED",
  "FORBIDDEN",
  "NOT_FOUND",
  "VALIDATION_ERROR",
  "CONFLICT",
  "RATE_LIMITED",
  "INTERNAL",
]);

export const apiError = z.object({
  code: ErrorCode,
  message: z.string(),
  details: z.record(z.string(), z.unknown()).optional(), 
});

// eslint-disable-next-line @typescript-eslint/explicit-function-return-type, @typescript-eslint/explicit-module-boundary-types
export const apiSuccess = <T extends z.ZodType>(data: T) =>
  z.object({
    success: z.literal(true),
    data,
  });

export const apiFailure = z.object({
  success: z.literal(false),
  error: apiError,
});

// eslint-disable-next-line @typescript-eslint/explicit-function-return-type, @typescript-eslint/explicit-module-boundary-types
export const apiResponse = <T extends z.ZodType>(data: T) =>
  z.discriminatedUnion("success", [apiSuccess(data), apiFailure]);

export type ApiError = z.infer<typeof apiError>;
export type ApiResponse<T> =
  | { success: true; data: T; }
  | { success: false; error: ApiError };
