# Fish Dock – Admin Operations Dashboard

SaaS-style administrative console for **Fish Dock**, managing daily seafood landing pricing, digital scale confirmations, WhatsApp conversations, orders, inventory, and analytics.

## Architecture & Features
- **Framework**: Next.js 16+ App Router, React 19, TypeScript, Tailwind CSS
- **Visualization**: Recharts interactive revenue & volume analytics
- **Authentication**: JWT auth with role authorization (`admin` / `admin123`)
- **Key Modules**:
  - **Overview**: Real-time KPI cards, weekly sales area chart, recent orders table, top catches.
  - **Order Operations**: Detailed view of requested catches, live scale weighing adjustment module, final price confirmation, WhatsApp contact button, status lifecycle transitions, CSV export.
  - **Product Management**: Complete CRUD, image URLs, origin & freshness specifications, instant status toggles.
  - **Dynamic Pricing**: Real-time rate card updates, required reason audit logging, Price History table.
  - **Inventory Tracking**: Stock balance, low-stock alerts, restock & spoilage transaction logging.
  - **Categories**: Category names, Bengali titles, icon keys, sort order.
  - **Customer Directory**: Phone-indexed customer spend and order history with direct WhatsApp chat links.
  - **System Settings**: WhatsApp Business Hotline, delivery tariffs, and price disclaimer notices.

## Running Locally

```bash
# Install dependencies
npm install

# Start development server on Port 3001
npm run dev -- -p 3001
```

Dashboard will be live at `http://localhost:3001`.

## Production Build & Docker

```bash
# Build standalone bundle
npm run build

# Start production server
npm start
```
