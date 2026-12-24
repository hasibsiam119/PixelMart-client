import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins"


const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("pixelmart");

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    database: mongodbAdapter(db, {
        client,
    }),
    emailAndPassword: {
        enabled: true,
    },
    socialProviders: {
        google: {
            clientId: (process.env.BETTER_AUTH_GOOGLE_CLIENT_ID ?? process.env.GOOGLE_CLIENT_ID) as string,
            clientSecret: (process.env.BETTER_AUTH_GOOGLE_CLIENT_SECRET ?? process.env.GOOGLE_CLIENT_SECRET) as string,
            mapProfileToUser: () => ({ role: "buyer" }),
        },
    },
    user: {
        additionalFields: {
            role: {
                type: ["buyer", "seller", "admin"],
                required: true,
                input: true,
            },
        },
    },
    plugins: [jwt()],

session: {
  cookieCache: {
    enabled: true,
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
},


});