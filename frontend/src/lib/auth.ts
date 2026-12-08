import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { admin, jwt, username } from "better-auth/plugins";
import { adminAc, userAc } from "better-auth/plugins/admin/access";
import { customAlphabet } from "nanoid";
import { sendVerificationEmail, sendPasswordResetEmail } from "./sendEmail";
const randomCode = customAlphabet("1234567890ABDCEFG", 8);

const client = new MongoClient(process.env.MONGODB_URL!);
const db = client.db();

const notifyAdminsOfNewAccount = async (userId: string) => {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URI;
  const secret = process.env.NEXT_PUBLIC_INTERNAL_HOOK_SECRET;
  if (!backendUrl || !secret || !userId) return;
  try {
    await fetch(`${backendUrl}/notifications/account-pending`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Secret": secret,
      },
      body: JSON.stringify({ userId }),
    });
  } catch (error) {
    // never block account creation because of a notification failure
  }
};

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: mongodbAdapter(db, {
    // so that trasactions may work
    client,
    usePlural: true,
  }),
  socialProviders: {
    google: {
      prompt: "select_account",
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    sendResetPassword: async ({
      user,
      url,
      token,
    }: {
      user: { name: string; email: string };
      url: string;
      token: string;
    }) => {
      await sendPasswordResetEmail({ url, token, user });
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      await sendVerificationEmail(user, url);
    },
    sendOnSignUp: true,
  },
  plugins: [
    username(),
    admin({
      roles: {
        admin: adminAc,
        user: userAc,
        liturgy: userAc,
        media: userAc,
      },
    }),
    jwt({ jwks: { jwksPath: "/secure/jwks.json" } }),
  ],
  session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
    },
  },
  user: {
    deleteUser: {
      enabled: true,
    },
    changeEmail: {
      enabled: true,
      // Allow unverified users to switch to a correct email before verification.
      updateEmailWithoutVerification: true,
    },
    additionalFields: {
      phone: {
        type: "string",
        required: false,
        input: true,
        unique: true,
      },
      gender: {
        type: ["m", "f"],
        required: false,
        input: true,
      },
      matricule: {
        type: "string",
        required: false,
        input: true,
        unique: true,
      },
      passport: {
        type: "string",
        required: false,
        input: true,
        unique: true,
      },
      algerianId: {
        type: "string",
        required: false,
        input: true,
        unique: true,
      },
      country: {
        type: "string",
        required: false,
        input: true,
        index: true,
      },
      birthdate: {
        type: "string",
        required: false,
        input: false,
      },
      dateOfBirth: {
        type: "date",
        required: false,
        input: true,
      },
      course: {
        type: "string",
        required: false,
        input: true,
      },
      userCode: {
        type: "string",
        required: false,
        defaultValue: randomCode(),
        input: false,
      },
      left: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: true,
      },
      deleted: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: true,
      },
      language: {
        type: "string",
        required: false,
        defaultValue: "english",
        input: true,
      },
      verified: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: true,
      },
      lastEditedBy: {
        type: "string",
        required: false,
        input: false,
        defaultValue: "user",
      },
      test: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user: { id: string }) => {
          await notifyAdminsOfNewAccount(user?.id);
        },
      },
      update: {
        before: async (data, context) => {
          const profileFields = [
            "name",
            "email",
            "username",
            "phone",
            "matricule",
            "passport",
            "algerianId",
            "country",
            "dateOfBirth",
            "course",
            "language",
            "gender",
            "verified",
            "left",
            "deleted",
          ];
          const touchesProfile = profileFields.some((field) =>
            Object.prototype.hasOwnProperty.call(data, field),
          );
          if (!touchesProfile) return;

          const actor = context?.context?.session?.user;
          if (!actor?.id) return;

          const editedBy = String(actor.role || "")
            .split(",")
            .includes("admin")
            ? "admin"
            : "user";

          return { data: { ...data, lastEditedBy: editedBy } };
        },
      },
    },
  },
});
