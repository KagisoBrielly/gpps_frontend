import { type Request, type Response, type NextFunction } from 'express'
import { ZodError, type ZodSchema } from 'zod'
import { sendFail } from '@src/utils/response.js'

/**
 * Express middleware that intercepts incoming requests and parses them against a Zod schema.
 * If the payload fails validation, it drops the request and securely returns a 400 JSend Fail response.
 * 
 * @param schema - The compiled Zod object schema mapping Body, Query, or Params payload boundaries.
 */
export const validateRequest = (schema: ZodSchema) => {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const validated = await schema.parseAsync({
                body: req.body,
                query: req.query,
                params: req.params,
            }) as Record<string, any>
            
            // Assign parsed and coerced data back to request object
            if (validated.body) req.body = validated.body
            if (validated.query) Object.assign(req.query, validated.query)
            if (validated.params) Object.assign(req.params, validated.params)
            
            return next()
        } catch (error: any) {
            if (error instanceof ZodError || error.name === 'ZodError') {
                const zodError = error as ZodError<any>
                // Map complex validation array into simple human-readable nested messages
                const mappedErrors = zodError.issues.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message
                }))
                
                // Return our centralized JSend response
                sendFail(res, mappedErrors, 'Payload validation failed', 400)
                return
            }
            next(error)
        }
    }
}
