# NovaCart: 3D E-commerce Fullstack

A complete e-commerce starter with:

- **Backend:** Node.js + Express REST API
- **Frontend:** Vanilla JS + CSS 3D card UI
- **Cart and checkout flow**
- **Search and product filtering**
- **API tests** using Node's test runner

## Run locally

```bash
npm install
npm start
```

Open http://localhost:3000

## Run tests

```bash
npm test
```

## API Endpoints

- `GET /api/health`
- `GET /api/products`
- `GET /api/products/:id`
- `GET /api/cart`
- `POST /api/cart`
- `PATCH /api/cart/:productId`
- `DELETE /api/cart/:productId`
- `POST /api/checkout`
