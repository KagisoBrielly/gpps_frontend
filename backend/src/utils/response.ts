import { type Response } from 'express'

/**
 * Custom API Response object for standardized backend responses.
 */
export class CustomApiResponse<T = any> {
    constructor(
        public status: 'success' | 'fail' | 'error',
        public statusCode: number,
        public message?: string,
        public data?: T | null
    ) {}

    /**
     * Dispatches the constructed response to the client.
     */
    send(res: Response) {
        const payload: any = { status: this.status }
        if (this.message) payload.message = this.message
        if (this.data !== undefined) payload.data = this.data

        return res.status(this.statusCode).json(payload);
    }

    static success<T>(res: Response, data: T, message?: string, statusCode: number = 200) {
        return new CustomApiResponse('success', statusCode, message, data).send(res);
    }

    static fail<T>(res: Response, data?: T, message: string = 'Validation failed', statusCode: number = 400) {
        return new CustomApiResponse('fail', statusCode, message, data).send(res);
    }

    static error(res: Response, message: string = 'Internal server error', statusCode: number = 500) {
        return new CustomApiResponse('error', statusCode, message, null).send(res);
    }
}

// ── Backwards compatibility with the rest of the controllers ──

export function sendSuccess<T>(res: Response, data: T, message?: string) {
    return CustomApiResponse.success(res, data, message);
}

export function sendFail<T>(res: Response, data?: T, message: string = 'Validation failed', statusCode: number = 400) {
    return CustomApiResponse.fail(res, data, message, statusCode);
}

export function sendError(res: Response, message: string = 'Internal server error', statusCode: number = 500) {
    return CustomApiResponse.error(res, message, statusCode);
}
