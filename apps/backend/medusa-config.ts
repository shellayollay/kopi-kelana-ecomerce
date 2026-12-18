import {
  loadEnv,
  defineConfig,
  Modules,
  ContainerRegistrationKeys,
} from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,

      authMethodsPerActor: {
        user: ["emailpass"],
        customer: ["emailpass", "google"],
      },
    },
  },

  modules: [
    {
      resolve: "./src/modules/review",
    },
    {
      resolve: "@medusajs/medusa/auth",
      dependencies: [
        Modules.CACHE,
        ContainerRegistrationKeys.LOGGER,
      ],
      options: {
        mfa: {
          encryption_key: process.env.AUTH_MFA_ENCRYPTION_KEY,
        },
        providers: [
          {
            resolve: "@medusajs/medusa/auth-emailpass",
            id: "emailpass",
          },
          {
            resolve: "@medusajs/medusa/auth-google",
            id: "google",
            options: {
              clientId: process.env.GOOGLE_CLIENT_ID,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET,
              callbackUrl: process.env.GOOGLE_CALLBACK_URL,
            },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/payment",
      options: {
        providers: [
          {
            resolve: "./src/modules/xendit",
            id: "xendit",
            options: {
              apiKey: process.env.XENDIT_SECRET_KEY,
              baseUrl: process.env.XENDIT_BASE_URL,
              webhookToken: process.env.XENDIT_WEBHOOK_TOKEN,
            },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/fulfillment",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/fulfillment-manual",
            id: "manual",
          },
          {
            resolve: "./src/modules/rajaongkir",
            id: "rajaongkir",
            options: {
              apiKey: process.env.RAJAONGKIR_API_KEY,
              baseUrl: process.env.RAJAONGKIR_BASE_URL,
              originId: process.env.RAJAONGKIR_ORIGIN_ID,
              couriers: process.env.RAJAONGKIR_COURIERS?.split(",")
                .map((courier) => courier.trim())
                .filter(Boolean),
              defaultWeight: Number(process.env.RAJAONGKIR_DEFAULT_WEIGHT ?? 1000),
              price: process.env.RAJAONGKIR_PRICE === "highest"
                ? "highest"
                : "lowest",
              fallbackAmount: Number(process.env.RAJAONGKIR_FALLBACK_AMOUNT ?? 0),
            },
          },
        ],
      },
    },
  ],
})
