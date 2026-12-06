# OneStop Mart API

This folder contains the Express and MongoDB backend for OneStop Mart.

## Folder guide

- `src/config` holds database and Firebase setup.
- `src/controllers` contains request handling.
- `src/middlewares` checks Firebase sessions, roles and errors.
- `src/models` defines MongoDB collections.
- `src/routes` maps API URLs to controllers.
- `src/services` holds Socket.IO and email helpers.
- `scripts/seedCatalog.js` creates the sample store catalog.

## Local setup

1. Copy `.env.example` to `.env` and fill in MongoDB plus Firebase service-account values.
2. Run `npm install` in this folder.
3. Run `npm run seed` to create the categories and sample products.
4. Run `npm run dev` to start the API at port 5000.

Firebase Admin creates the account set by `ADMIN_EMAIL` and `ADMIN_PASSWORD` at startup, sets its `admin` custom claim and keeps an equivalent admin user in MongoDB. Change the starter credentials before hosting.

The catalog uses public Unsplash image URLs as product-photo placeholders. Replace them with your own product photography before a commercial launch.
