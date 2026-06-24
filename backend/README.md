# GPPS Bookstore System - Architecture Blueprint

This document provides a technical overview of the GPPS Bookstore Database schema and the core business logic. 
By removing Prisma, this system operates natively on PostgreSQL via the `pg` driver using pure `UUID` keys and standard `snake_case` naming conventions.

## Core Business Logic Concepts

### 1. The Physical vs. Digital Fork
The entire system behaves differently depending on the `product_type` column located on the `inventory.product` table:
*   **Digital Products:** Have infinite stock. Purchases skip the inventory logic and immediately grant download access.
*   **Physical Products:** Require strict inventory management. When an order is placed, a database transaction *must* deduct stock from the inventory ledger. A `shipping_address_id` is mandatory.

### 2. Parent-Child Product Model (Subscriptions)
To handle serial publications seamlessly:
*   **Product Family (`inventory.product_family`):** Represents the overarching "Series" (e.g., "The Botswana Gazette"). Users buy subscriptions to the *Family*, not to individual products.
*   **Product (`inventory.product`):** Represents a single published edition (e.g., "The Botswana Gazette Vol 42"). This sits underneath the family.

### 3. Dual-Check Authorization (Digital Access)
To verify if a user has access to download a digital product's `file_key`, your Node.js service should run a single, combined SQL `UNION` query that checks two conditions:
1.  **Direct Purchase:** Is there a row in `sales.order_item` matching the `user_id` and the `product_id`?
2.  **Subscription Access:** Does the user have an `ACTIVE` subscription to the product's `family_id` where the `product.publication_date` is *greater than or equal to* the `subscription.start_date`?

### 4. Event-Sourced Inventory Ledger
The `inventory.inventory_level` table is just a fast cache (a snapshot). The true source of truth is the `inventory.inventory_transaction` table. When stock changes, your code must wrap the operation in a Node.js `BEGIN/COMMIT` transaction that inserts into the ledger, and then updates the snapshot. This ensures complete auditability.

---

## Database Entity-Relationship Diagram

Below is the visual map of how the schemas connect to power the logic above.

```mermaid
erDiagram
    %% Auth Schema
    USERS {
        UUID id PK
        TEXT email
        TEXT role
    }
    ADDRESS {
        UUID id PK
        UUID user_id FK
        TEXT street_address
    }
    USERS ||--o{ ADDRESS : "has delivery"

    %% Inventory Schema
    PRODUCT_FAMILY {
        UUID id PK
        TEXT name
    }
    PRODUCT {
        UUID id PK
        UUID family_id FK
        TEXT product_type
        TIMESTAMP publication_date
    }
    PRODUCT_FAMILY ||--o{ PRODUCT : "contains editions"
    
    INVENTORY_TRANSACTION {
        UUID id PK
        UUID product_id FK
        INTEGER quantity_change
    }
    INVENTORY_LEVEL {
        UUID product_id PK
        INTEGER available_stock
    }
    PRODUCT ||--o{ INVENTORY_TRANSACTION : "ledger (logs)"
    PRODUCT ||--|| INVENTORY_LEVEL : "snapshot (cache)"

    %% Sales Schema
    ORDERS {
        UUID id PK
        UUID user_id FK
        UUID shipping_address_id FK
    }
    ORDER_ITEM {
        UUID id PK
        UUID order_id FK
        UUID product_id FK
    }
    SUBSCRIPTION {
        UUID id PK
        UUID user_id FK
        UUID family_id FK
        TIMESTAMP start_date
    }
    
    USERS ||--o{ ORDERS : "places"
    ORDERS ||--o{ ORDER_ITEM : "contains"
    PRODUCT ||--o{ ORDER_ITEM : "bought as"
    USERS ||--o{ SUBSCRIPTION : "subscribes to"
    PRODUCT_FAMILY ||--o{ SUBSCRIPTION : "subscribed to"
```
