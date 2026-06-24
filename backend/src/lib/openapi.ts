/**
 * OpenAPI 3.1 specification for the Botswana Government Bookshop API.
 */

const successEnvelope = (dataRef: string) => ({
    type: 'object',
    properties: {
        status: { type: 'string', example: 'success' },
        data: { $ref: `#/components/schemas/${dataRef}` },
        message: { type: 'string', example: 'Operation successful' },
    },
})

const failEnvelope = {
    type: 'object',
    properties: {
        status: { type: 'string', example: 'fail' },
        data: {
            type: 'array',
            items: {
                type: 'object',
                properties: {
                    field: { type: 'string', example: 'email' },
                    message: { type: 'string', example: 'Must be a valid email address' },
                },
            },
        },
        message: { type: 'string', example: 'Payload validation failed' },
    },
}

const errorEnvelope = {
    type: 'object',
    properties: {
        status: { type: 'string', example: 'error' },
        data: { type: 'null' },
        message: { type: 'string', example: 'An unexpected server error occurred' },
    },
}

const commonResponses = {
    '400': {
        description: 'Validation failed or bad request',
        content: { 'application/json': { schema: failEnvelope } },
    },
    '403': {
        description: 'Forbidden or unauthorized',
        content: { 'application/json': { schema: failEnvelope } },
    },
    '404': {
        description: 'Resource not found',
        content: { 'application/json': { schema: failEnvelope } },
    },
    '500': {
        description: 'Internal server error',
        content: { 'application/json': { schema: errorEnvelope } },
    },
}

export const openApiSpec = {
    openapi: '3.1.0',
    info: {
        title: 'Botswana Government Bookshop API',
        version: '1.0.0',
        description: 'Production-grade REST API powering the Botswana GPPS online bookshop.',
    },
    servers: [
        { url: 'http://localhost:5000', description: 'Local development backend' },
    ],
    tags: [
        { name: 'System', description: 'Health and status endpoints' },
        { name: 'Authentication', description: 'User registration, login, and session management' },
        { name: 'Inventory', description: 'Product, category, and department management' },
        { name: 'Subscriptions', description: 'Subscription lifecycle and management' },
        { name: 'Downloads', description: 'Download access and signed URL generation' },
        { name: 'Orders', description: 'Order creation and status updates' },
        { name: 'Users', description: 'User profile and admin user management' },
        { name: 'Logs', description: 'Audit trail and log retrieval endpoints' },
        { name: 'Cart', description: 'Shopping cart and checkout endpoints' },
    ],
    paths: {
        '/api/families': {
            get: {
                summary: 'Get all product families',
                description: 'Retrieves all product families (serials).',
                tags: ['Inventory'],
                responses: {
                    '200': {
                        description: 'Families retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('ProductFamilyList') } },
                    },
                    ...commonResponses,
                },
            },
            post: {
                summary: 'Create a new product family',
                description: 'Creates a new product family (serial/periodical). Admin only.',
                tags: ['Inventory'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    name: { type: 'string' },
                                    description: { type: 'string' },
                                    isSubscriptionAvailable: { type: 'boolean' }
                                },
                                required: ['name']
                            }
                        }
                    }
                },
                responses: {
                    '200': {
                        description: 'Family created successfully',
                        content: { 'application/json': { schema: successEnvelope('ProductFamily') } },
                    },
                    ...commonResponses,
                },
            }
        },
        '/api/inventory/add-stock': {
            post: {
                summary: 'Add stock to a physical product',
                description: 'Increments the available stock of a product and logs an inventory transaction.',
                tags: ['Inventory'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    productId: { type: 'string', format: 'uuid' },
                                    quantity: { type: 'integer', minimum: 1 },
                                    referenceId: { type: 'string', nullable: true },
                                },
                                required: ['productId', 'quantity'],
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Stock added successfully',
                        content: { 'application/json': { schema: successEnvelope('InventoryLevel') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/inventory/{productId}': {
            get: {
                summary: 'Get inventory level for a product',
                description: 'Retrieves the current available and reserved stock levels for a product.',
                tags: ['Inventory'],
                parameters: [
                    {
                        name: 'productId',
                        in: 'path',
                        required: true,
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'Inventory level retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('InventoryLevel') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/health': {
            get: {
                summary: 'API Health Check',
                description: 'Returns the current uptime of the API and confirms the service is available.',
                tags: ['System'],
                responses: {
                    '200': {
                        description: 'API is healthy',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        status: { type: 'string', example: 'success' },
                                        data: {
                                            type: 'object',
                                            properties: {
                                                uptime: { type: 'number', example: 12.34 },
                                            },
                                        },
                                        message: { type: 'string', example: 'API is healthy' },
                                    },
                                },
                            },
                        },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/auth/register': {
            post: {
                summary: 'Register a new user',
                description: 'Creates a new user account with a strong password and starts an authenticated session.',
                tags: ['Authentication'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/AuthSignUpRequest' },
                            example: {
                                firstName: 'John',
                                lastName: 'Citizen',
                                email: 'john@example.bw',
                                password: 'Secure@1234',
                                idNumber: 'BW-123456789',
                                idExpiry: '2030-12-31',
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'User registered successfully',
                        content: { 'application/json': { schema: successEnvelope('User') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/auth/login': {
            post: {
                summary: 'Sign in with email and password',
                description: 'Authenticates a user and returns session details. A cookie is set for subsequent authenticated calls.',
                tags: ['Authentication'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/AuthSignInRequest' },
                            example: {
                                email: 'john@example.bw',
                                password: 'Secure@1234',
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Authentication successful',
                        content: { 'application/json': { schema: successEnvelope('Session') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/auth/logout': {
            post: {
                summary: 'Sign out of the current session',
                description: 'Ends the current authenticated session by clearing the authentication cookie.',
                tags: ['Authentication'],
                responses: {
                    '200': {
                        description: 'Signed out successfully',
                        content: { 'application/json': { schema: successEnvelope('EmptyObject') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/auth/session': {
            get: {
                summary: 'Get the current session',
                description: 'Returns the currently authenticated user session if one exists.',
                tags: ['Authentication'],
                responses: {
                    '200': {
                        description: 'Session found',
                        content: { 'application/json': { schema: successEnvelope('Session') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/auth/forgot-password': {
            post: {
                summary: 'Request password reset instructions',
                description: 'Initiates a password reset flow and sends an email to the user if the account exists.',
                tags: ['Authentication'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/AuthForgotPasswordRequest' },
                            example: {
                                email: 'john@example.bw',
                                redirectTo: 'http://localhost:3000/reset-password',
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Password reset requested successfully',
                        content: { 'application/json': { schema: successEnvelope('EmptyObject') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/auth/reset-password': {
            post: {
                summary: 'Reset a forgotten password',
                description: 'Completes the password reset process using a token sent by email.',
                tags: ['Authentication'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/AuthResetPasswordRequest' },
                            example: {
                                newPassword: 'NewSecure@1234',
                                token: 'paste-token-from-reset-email-here',
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Password reset successfully',
                        content: { 'application/json': { schema: successEnvelope('EmptyObject') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/auth/admin/users/{userId}/role': {
            patch: {
                summary: 'Update a user role',
                description: 'Updates the role assigned to a user. Requires administrator privileges.',
                tags: ['Authentication'],
                parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' }, description: 'ID of the user to update' }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/AuthChangeRoleRequest' },
                            example: {
                                role: 'ADMIN',
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'User role updated successfully',
                        content: { 'application/json': { schema: successEnvelope('User') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/products': {
            get: {
                summary: 'List all products',
                description: 'Lists available products and includes signed download URLs for digital items when applicable.',
                tags: ['Inventory'],
                parameters: [{ name: 'name', in: 'query', schema: { type: 'string' }, description: 'Filter products by name substring' }],
                responses: {
                    '200': {
                        description: 'Products retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        status: { type: 'string', example: 'success' },
                                        data: { type: 'array', items: { $ref: '#/components/schemas/Product' } },
                                        message: { type: 'string', example: 'Products retrieved successfully' },
                                    },
                                },
                            },
                        },
                    },
                    ...commonResponses,
                },
            },
            post: {
                summary: 'Create a product',
                description: 'Creates a new product entry. Uploads a file for digital products when provided. The `file` field is required when `type` is DIGITAL.',
                tags: ['Inventory'],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: { $ref: '#/components/schemas/ProductCreateRequest' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Product created successfully',
                        content: { 'application/json': { schema: successEnvelope('Product') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/products/{id}': {
            get: {
                summary: 'Get product details',
                description: 'Retrieves a single product by ID and returns a signed download URL when available.',
                tags: ['Inventory'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Product retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('Product') } },
                    },
                    ...commonResponses,
                },
            },
            delete: {
                summary: 'Delete a product',
                description: 'Deletes a product and removes its associated file from object storage if it exists.',
                tags: ['Inventory'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Product deleted successfully',
                        content: { 'application/json': { schema: successEnvelope('EmptyObject') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/files/upload': {
            post: {
                summary: 'Upload a product file',
                description: 'Uploads a file to SeaweedFS and links it to a product. Requires ADMIN or PUBLISHER role.',
                tags: ['Inventory'],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: ['productId', 'file'],
                                properties: {
                                    productId: { type: 'string', format: 'uuid' },
                                    file: { type: 'string', format: 'binary' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'File uploaded successfully',
                        content: { 'application/json': { schema: successEnvelope('Product') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/files/{productId}/download': {
            get: {
                summary: 'Get a presigned download URL',
                description: 'Generates a secure, temporary download URL for the product file.',
                tags: ['Inventory'],
                parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Download URL generated successfully',
                        content: { 'application/json': { schema: successEnvelope('DownloadUrlResponse') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/files/{productId}': {
            delete: {
                summary: 'Delete a product file',
                description: 'Deletes a product file from SeaweedFS and removes the tracking fields from the database record.',
                tags: ['Inventory'],
                parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'File deleted successfully',
                        content: { 'application/json': { schema: successEnvelope('Product') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/categories': {
            get: {
                summary: 'List all categories',
                description: 'Returns all product categories in the system.',
                tags: ['Inventory'],
                responses: {
                    '200': {
                        description: 'Categories retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        status: { type: 'string', example: 'success' },
                                        data: { type: 'array', items: { $ref: '#/components/schemas/Category' } },
                                        message: { type: 'string', example: 'Categories retrieved successfully' },
                                    },
                                },
                            },
                        },
                    },
                    ...commonResponses,
                },
            },
            post: {
                summary: 'Create a category',
                description: 'Creates a new category for organizing products.',
                tags: ['Inventory'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/CategoryCreateRequest' },
                            example: { name: 'Publications' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Category created successfully',
                        content: { 'application/json': { schema: successEnvelope('Category') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/categories/{id}': {
            get: {
                summary: 'Get a category by ID',
                description: 'Retrieves details for a specific category.',
                tags: ['Inventory'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Category retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('Category') } },
                    },
                    ...commonResponses,
                },
            },
            put: {
                summary: 'Update a category',
                description: 'Updates the name for an existing category.',
                tags: ['Inventory'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/CategoryUpdateRequest' },
                            example: { name: 'Official Publications' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Category updated successfully',
                        content: { 'application/json': { schema: successEnvelope('Category') } },
                    },
                    ...commonResponses,
                },
            },
            delete: {
                summary: 'Delete a category',
                description: 'Removes a category by its ID.',
                tags: ['Inventory'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Category deleted successfully',
                        content: { 'application/json': { schema: successEnvelope('Category') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/departments': {
            get: {
                summary: 'List all departments',
                description: 'Returns government departments used to categorize products.',
                tags: ['Inventory'],
                responses: {
                    '200': {
                        description: 'Departments retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        status: { type: 'string', example: 'success' },
                                        data: { type: 'array', items: { $ref: '#/components/schemas/Department' } },
                                        message: { type: 'string', example: 'Departments retrieved successfully' },
                                    },
                                },
                            },
                        },
                    },
                    ...commonResponses,
                },
            },
            post: {
                summary: 'Create a department',
                description: 'Creates a department record. Requires ADMIN or MINISTRY_PUBLISHER role.',
                tags: ['Inventory'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/DepartmentCreateRequest' },
                            example: { name: 'Ministry of Education', code: 'EDU' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Department created successfully',
                        content: { 'application/json': { schema: successEnvelope('Department') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/departments/{id}': {
            get: {
                summary: 'Get a department by ID',
                description: 'Retrieves a single department using its UUID.',
                tags: ['Inventory'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Department retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('Department') } },
                    },
                    ...commonResponses,
                },
            },
            put: {
                summary: 'Update a department',
                description: 'Updates an existing department’s name or code.',
                tags: ['Inventory'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/DepartmentUpdateRequest' },
                            example: { name: 'Ministry of Education and Skills', code: 'EDU' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Department updated successfully',
                        content: { 'application/json': { schema: successEnvelope('Department') } },
                    },
                    ...commonResponses,
                },
            },
            delete: {
                summary: 'Delete a department',
                description: 'Removes a department from the system by its ID.',
                tags: ['Inventory'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Department deleted successfully',
                        content: { 'application/json': { schema: successEnvelope('Department') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/subscriptions': {
            post: {
                summary: 'Create a subscription',
                description: 'Creates a subscription record for a user plan.',
                tags: ['Subscriptions'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/SubscriptionCreateRequest' },
                            example: {
                                userId: '00000000-0000-0000-0000-000000000001',
                                planType: 'ANNUAL',
                                endDate: '2027-12-31T23:59:59Z',
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Subscription created successfully',
                        content: { 'application/json': { schema: successEnvelope('Subscription') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/subscriptions/me': {
            get: {
                summary: 'Get subscriptions for the authenticated user',
                description: 'Returns the subscriptions that belong to the current authenticated user.',
                tags: ['Subscriptions'],
                responses: {
                    '200': {
                        description: 'Subscriptions retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        status: { type: 'string', example: 'success' },
                                        data: { type: 'array', items: { $ref: '#/components/schemas/Subscription' } },
                                        message: { type: 'string', example: 'Subscriptions retrieved successfully' },
                                    },
                                },
                            },
                        },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/subscriptions/{id}': {
            get: {
                summary: 'Get a subscription by ID',
                description: 'Retrieves a subscription if the caller is the owner or has sufficient privileges.',
                tags: ['Subscriptions'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Subscription retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('Subscription') } },
                    },
                    ...commonResponses,
                },
            },
            put: {
                summary: 'Update a subscription',
                description: 'Updates subscription status or end date. Requires administrative privileges.',
                tags: ['Subscriptions'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/SubscriptionUpdateRequest' },
                            example: { status: 'ACTIVE', endDate: '2027-12-31T23:59:59Z' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Subscription updated successfully',
                        content: { 'application/json': { schema: successEnvelope('Subscription') } },
                    },
                    ...commonResponses,
                },
            },
            delete: {
                summary: 'Delete a subscription',
                description: 'Deletes a subscription by ID. Requires administrative privileges.',
                tags: ['Subscriptions'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Subscription deleted successfully',
                        content: { 'application/json': { schema: successEnvelope('Subscription') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/downloads/me': {
            get: {
                summary: 'List download access records for the current user',
                description: 'Returns eligible download access tokens and metadata for the authenticated user.',
                tags: ['Downloads'],
                responses: {
                    '200': {
                        description: 'Download accesses retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        status: { type: 'string', example: 'success' },
                                        data: { type: 'array', items: { $ref: '#/components/schemas/DownloadAccess' } },
                                        message: { type: 'string', example: 'Download access list retrieved successfully' },
                                    },
                                },
                            },
                        },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/downloads/{id}/download': {
            post: {
                summary: 'Generate a presigned download URL',
                description: 'Generates a temporary signed URL for a single download access record.',
                tags: ['Downloads'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Download URL generated successfully',
                        content: { 'application/json': { schema: successEnvelope('DownloadUrlResponse') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/orders': {
            post: {
                summary: 'Create an order',
                description: 'Creates a new order for the authenticated user with one or more order items.',
                tags: ['Orders'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/OrderCreateRequest' },
                            example: {
                                totalAmount: 99.99,
                                items: [
                                    { productId: '00000000-0000-0000-0000-000000000001', price: 49.99, quantity: 1 },
                                    { productId: '00000000-0000-0000-0000-000000000002', price: 50.00, quantity: 1 },
                                ],
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Order created successfully',
                        content: { 'application/json': { schema: successEnvelope('Order') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/orders/{id}': {
            get: {
                summary: 'Get an order by ID',
                description: 'Retrieves an order for the authenticated user, admin, or auditor.',
                tags: ['Orders'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Order retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('Order') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/orders/{id}/status': {
            put: {
                summary: 'Update order status',
                description: 'Updates the status of an existing order. Requires administrative permissions.',
                tags: ['Orders'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/OrderStatusUpdateRequest' },
                            example: { status: 'PAID' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Order status updated successfully',
                        content: { 'application/json': { schema: successEnvelope('Order') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/users/me': {
            get: {
                summary: 'Get current user profile',
                description: 'Returns the profile information for the logged-in user.',
                tags: ['Users'],
                responses: {
                    '200': {
                        description: 'Profile retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('User') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/users/{id}': {
            get: {
                summary: 'Get a user by ID',
                description: 'Retrieves a user profile by ID. Requires administrator access.',
                tags: ['Users'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'User retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('User') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/users/role/{role}': {
            get: {
                summary: 'Get users by role',
                description: 'Returns all users matching the requested role. Requires administrative privileges.',
                tags: ['Users'],
                parameters: [{ name: 'role', in: 'path', required: true, schema: { type: 'string' }, description: 'Role filter value' }],
                responses: {
                    '200': {
                        description: 'Users retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        status: { type: 'string', example: 'success' },
                                        data: { type: 'array', items: { $ref: '#/components/schemas/User' } },
                                        message: { type: 'string', example: 'Users retrieved successfully' },
                                    },
                                },
                            },
                        },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/users/{id}/role': {
            patch: {
                summary: 'Update a user role',
                description: 'Changes a user’s role to a new valid value. Requires admin authorization.',
                tags: ['Users'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UserRoleUpdateRequest' },
                            example: { role: 'LIBRARIAN' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'User role updated successfully',
                        content: { 'application/json': { schema: successEnvelope('User') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/audit-logs/me': {
            get: {
                summary: 'Get current user audit logs',
                description: 'Returns audit log events associated with the authenticated user.',
                tags: ['Logs'],
                responses: {
                    '200': {
                        description: 'Audit logs retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        status: { type: 'string', example: 'success' },
                                        data: { type: 'array', items: { $ref: '#/components/schemas/AuditLog' } },
                                        message: { type: 'string', example: 'Audit logs retrieved successfully' },
                                    },
                                },
                            },
                        },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/audit-logs/{id}': {
            get: {
                summary: 'Get audit log by ID',
                description: 'Retrieves a single audit log event by its ID. Access is limited to owners, admins, and auditors.',
                tags: ['Logs'],
                parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Audit log retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('AuditLog') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/audit-logs/user/{userId}': {
            get: {
                summary: 'Get audit logs by user ID',
                description: 'Returns audit logs that belong to the requested user. Requires admin or auditor access.',
                tags: ['Logs'],
                parameters: [{ name: 'userId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Audit logs retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        status: { type: 'string', example: 'success' },
                                        data: { type: 'array', items: { $ref: '#/components/schemas/AuditLog' } },
                                        message: { type: 'string', example: 'Audit logs retrieved successfully' },
                                    },
                                },
                            },
                        },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/cart': {
            get: {
                summary: 'Get the current user cart',
                description: 'Retrieves the cart and all items for the currently authenticated user.',
                tags: ['Cart'],
                responses: {
                    '200': {
                        description: 'Cart retrieved successfully',
                        content: { 'application/json': { schema: successEnvelope('Cart') } },
                    },
                    ...commonResponses,
                },
            },
            delete: {
                summary: 'Clear the cart',
                description: 'Removes all items from the current user cart.',
                tags: ['Cart'],
                responses: {
                    '200': {
                        description: 'Cart cleared successfully',
                        content: { 'application/json': { schema: successEnvelope('Cart') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/cart/items': {
            post: {
                summary: 'Add an item to the cart',
                description: 'Adds a product to the user cart with a specified quantity.',
                tags: ['Cart'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    productId: { type: 'string', format: 'uuid' },
                                    quantity: { type: 'integer', minimum: 1 },
                                },
                                required: ['productId', 'quantity'],
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Item added successfully',
                        content: { 'application/json': { schema: successEnvelope('Cart') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/cart/items/{productId}': {
            put: {
                summary: 'Update item quantity',
                description: 'Updates the quantity of a specific item in the cart.',
                tags: ['Cart'],
                parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: { quantity: { type: 'integer', minimum: 0 } },
                                required: ['quantity'],
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Quantity updated successfully',
                        content: { 'application/json': { schema: successEnvelope('Cart') } },
                    },
                    ...commonResponses,
                },
            },
            delete: {
                summary: 'Remove item from cart',
                description: 'Removes an item completely from the cart.',
                tags: ['Cart'],
                parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
                responses: {
                    '200': {
                        description: 'Item removed successfully',
                        content: { 'application/json': { schema: successEnvelope('Cart') } },
                    },
                    ...commonResponses,
                },
            },
        },
        '/api/cart/checkout': {
            post: {
                summary: 'Checkout the cart',
                description: 'Converts the cart into an order, reserves physical stock, and clears the cart.',
                tags: ['Cart'],
                responses: {
                    '201': {
                        description: 'Checkout successful',
                        content: { 'application/json': { schema: successEnvelope('Order') } },
                    },
                    ...commonResponses,
                },
            },
        },
    },
    components: {
        schemas: {
            EmptyObject: {
                type: 'object',
                properties: {},
            },
            AuthSignUpRequest: {
                type: 'object',
                required: ['firstName', 'lastName', 'email', 'password', 'idNumber', 'idExpiry', 'userType', 'idType'],
                properties: {
                    firstName: { type: 'string', example: 'John' },
                    lastName:  { type: 'string', example: 'Citizen' },
                    email:     { type: 'string', format: 'email', example: 'john@example.bw' },
                    password:  { type: 'string', example: 'Secure@1234', description: 'Min 8 chars, one uppercase, one digit' },
                    idNumber:  { type: 'string', example: 'BW-123456789' },
                    idExpiry:  { type: 'string', example: '2030-12-31', description: 'ISO date string (YYYY-MM-DD)' },
                    userType:  { type: 'string', default: 'CITIZEN', enum: ['CITIZEN', 'NON_CITIZEN'], example: 'CITIZEN' },
                    idType:    { type: 'string', default: 'NATIONAL_ID', enum: ['NATIONAL_ID', 'PASSPORT', 'RESIDENCE_PERMIT'], example: 'NATIONAL_ID' },
                    countryOfOrigin: { type: 'string', example: 'Botswana' },
                },
            },
            AuthSignInRequest: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email:    { type: 'string', format: 'email', example: 'john@example.bw' },
                    password: { type: 'string', example: 'Secure@1234' },
                },
            },
            AuthForgotPasswordRequest: {
                type: 'object',
                required: ['email', 'redirectTo'],
                properties: {
                    email:      { type: 'string', format: 'email', example: 'john@example.bw' },
                    redirectTo: { type: 'string', format: 'uri', example: 'http://localhost:3000/reset-password' },
                },
            },
            AuthResetPasswordRequest: {
                type: 'object',
                required: ['newPassword', 'token'],
                properties: {
                    newPassword: { type: 'string', example: 'NewSecure@1234', description: 'Min 8 chars, one uppercase, one digit' },
                    token:       { type: 'string', example: 'paste-token-from-reset-email-here' },
                },
            },
            AuthChangeRoleRequest: {
                type: 'object',
                required: ['role'],
                properties: {
                    role: { type: 'string', enum: ['CUSTOMER', 'ADMIN', 'LIBRARIAN', 'MINISTRY_PUBLISHER', 'AUDITOR'], example: 'ADMIN' },
                },
            },
            UserRoleUpdateRequest: {
                type: 'object',
                required: ['role'],
                properties: {
                    role: { type: 'string', enum: ['CUSTOMER', 'ADMIN', 'LIBRARIAN', 'MINISTRY_PUBLISHER', 'AUDITOR'], example: 'LIBRARIAN' },
                },
            },
            ProductCreateRequest: {
                type: 'object',
                required: ['title', 'price', 'type', 'format', 'department', 'category'],
                properties: {
                    title: { type: 'string', example: 'Introduction to Botswana Governance' },
                    isbn: { type: 'string', example: '978-1234567890' },
                    description: { type: 'string', example: 'A complete guide to government policy and procedure.' },
                    price: { type: 'number', example: 49.99 },
                    type: { type: 'string', enum: ['DIGITAL', 'PHYSICAL', 'SUBSCRIPTION', 'GEOSPATIAL_DATA'], example: 'DIGITAL' },
                    format: { type: 'string', enum: ['PDF', 'EBOOK', 'SHAPEFILE', 'TIFF', 'HARDCOPY', 'PHOTOGRAPH'], example: 'PDF' },
                    isSubscription: { type: 'boolean', example: false },
                    department: { type: 'string', example: 'Ministry of Education' },
                    category: { type: 'string', example: 'Publications' },
                    file: { type: 'string', format: 'binary', description: 'Optional product file upload for digital products.' },
                },
            },
            Product: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    title: { type: 'string' },
                    isbn: { type: 'string' },
                    description: { type: 'string' },
                    price: { type: 'number' },
                    product_type: { type: 'string', enum: ['DIGITAL', 'PHYSICAL', 'SUBSCRIPTION', 'GEOSPATIAL_DATA'] },
                    format: { type: 'string', enum: ['PDF', 'EBOOK', 'SHAPEFILE', 'TIFF', 'HARDCOPY', 'PHOTOGRAPH'] },
                    department_id: { type: 'string', format: 'uuid' },
                    category_id: { type: 'string', format: 'uuid' },
                    family_id: { type: 'string', format: 'uuid', nullable: true },
                    file_key: { type: 'string', nullable: true },
                    metadata: { type: 'object', nullable: true },
                    publication_date: { type: 'string', format: 'date-time', nullable: true },
                    downloadUrl: { type: 'string', nullable: true, format: 'uri' },
                },
            },
            CategoryCreateRequest: {
                type: 'object',
                required: ['name'],
                properties: {
                    name: { type: 'string', example: 'Publications' },
                },
            },
            CategoryUpdateRequest: {
                type: 'object',
                required: ['name'],
                properties: {
                    name: { type: 'string', example: 'Official Publications' },
                },
            },
            Category: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                },
            },
            DepartmentCreateRequest: {
                type: 'object',
                required: ['name', 'code'],
                properties: {
                    name: { type: 'string', example: 'Ministry of Education' },
                    code: { type: 'string', example: 'EDU' },
                },
            },
            DepartmentUpdateRequest: {
                type: 'object',
                properties: {
                    name: { type: 'string', example: 'Ministry of Education and Skills' },
                    code: { type: 'string', example: 'EDU' },
                },
            },
            Department: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                    code: { type: 'string' },
                },
            },
            SubscriptionCreateRequest: {
                type: 'object',
                required: ['userId', 'planType', 'endDate'],
                properties: {
                    userId: { type: 'string', format: 'uuid', example: 'usr-1234' },
                    planType: { type: 'string', example: 'ANNUAL' },
                    endDate: { type: 'string', format: 'date-time', example: '2026-12-31T23:59:59Z' },
                },
            },
            SubscriptionUpdateRequest: {
                type: 'object',
                properties: {
                    status: { type: 'string', enum: ['ACTIVE', 'EXPIRED', 'PENDING_RENEWAL'], example: 'ACTIVE' },
                    endDate: { type: 'string', format: 'date-time', example: '2026-12-31T23:59:59Z' },
                },
            },
            Subscription: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    user_id: { type: 'string', format: 'uuid' },
                    plan_type: { type: 'string' },
                    status: { type: 'string', enum: ['ACTIVE', 'EXPIRED', 'PENDING_RENEWAL'] },
                    start_date: { type: 'string', format: 'date-time' },
                    end_date: { type: 'string', format: 'date-time' },
                },
            },
            DownloadAccessCreateRequest: {
                type: 'object',
                required: ['productId', 'maxDownloads', 'expiresInDays'],
                properties: {
                    productId: { type: 'string', format: 'uuid', example: 'prod-1234' },
                    maxDownloads: { type: 'integer', example: 3 },
                    expiresInDays: { type: 'integer', example: 7 },
                },
            },
            DownloadAccess: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    product_id: { type: 'string', format: 'uuid' },
                    user_id: { type: 'string', format: 'uuid' },
                    max_downloads: { type: 'integer' },
                    download_count: { type: 'integer' },
                    expires_at: { type: 'string', format: 'date-time' },
                },
            },
            DownloadUrlResponse: {
                type: 'object',
                properties: {
                    downloadUrl: { type: 'string', format: 'uri' },
                },
            },
            OrderCreateRequest: {
                type: 'object',
                required: ['totalAmount', 'items'],
                properties: {
                    totalAmount: { type: 'number', example: 99.99 },
                    items: {
                        type: 'array',
                        items: {
                            type: 'object',
                            required: ['productId', 'price', 'quantity'],
                            properties: {
                                productId: { type: 'string', format: 'uuid' },
                                price: { type: 'number', example: 49.99 },
                                quantity: { type: 'integer', example: 1 },
                            },
                        },
                    },
                },
            },
            OrderStatusUpdateRequest: {
                type: 'object',
                required: ['status'],
                properties: {
                    status: { type: 'string', enum: ['PENDING', 'PAID', 'CANCELLED', 'PROCESSING', 'COMPLETED'], example: 'PENDING' },
                },
            },
            Order: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    user_id: { type: 'string', format: 'uuid' },
                    total_amount: { type: 'number' },
                    status: { type: 'string', enum: ['PENDING', 'PAID', 'CANCELLED', 'PROCESSING', 'COMPLETED'] },
                    created_at: { type: 'string', format: 'date-time' },
                    items: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                product_id: { type: 'string', format: 'uuid' },
                                price: { type: 'number' },
                                quantity: { type: 'integer' },
                            },
                        },
                    },
                },
            },
            User: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    firstName: { type: 'string' },
                    lastName: { type: 'string' },
                    email: { type: 'string', format: 'email' },
                    role: { type: 'string', enum: ['CUSTOMER', 'ADMIN', 'LIBRARIAN', 'MINISTRY_PUBLISHER', 'AUDITOR'], default: 'CUSTOMER' },
                    userType: { type: 'string', enum: ['CITIZEN', 'NON_CITIZEN'], default: 'CITIZEN' },
                    idType: { type: 'string', enum: ['NATIONAL_ID', 'PASSPORT', 'RESIDENCE_PERMIT'], default: 'NATIONAL_ID' },
                    countryOfOrigin: { type: 'string', nullable: true },
                },
            },
            AuditLog: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    user_id: { type: 'string', format: 'uuid' },
                    action: { type: 'string' },
                    resource: { type: 'string' },
                    created_at: { type: 'string', format: 'date-time' },
                },
            },
            Session: {
                type: 'object',
                properties: {
                    session: {
                        type: 'object',
                        properties: {
                            token: { type: 'string' },
                            expiresAt: { type: 'string', format: 'date-time' },
                        },
                    },
                    user: { $ref: '#/components/schemas/User' },
                },
            },
            ProductFamily: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    name: { type: 'string' },
                    description: { type: 'string', nullable: true },
                    isSubscriptionAvailable: { type: 'boolean' },
                    createdAt: { type: 'string', format: 'date-time' },
                    updatedAt: { type: 'string', format: 'date-time' },
                },
            },
            ProductFamilyList: {
                type: 'array',
                items: { $ref: '#/components/schemas/ProductFamily' },
            },
            CartItem: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    cart_id: { type: 'string', format: 'uuid' },
                    product_id: { type: 'string', format: 'uuid' },
                    quantity: { type: 'integer' },
                    created_at: { type: 'string', format: 'date-time' },
                    product: { $ref: '#/components/schemas/Product' },
                },
            },
            Cart: {
                type: 'object',
                properties: {
                    id: { type: 'string', format: 'uuid' },
                    userId: { type: 'string', format: 'uuid' },
                    items: { type: 'array', items: { $ref: '#/components/schemas/CartItem' } },
                },
            },
        },
    },
}
