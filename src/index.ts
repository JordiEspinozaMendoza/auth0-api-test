import express from "express";
import cors from "cors";
import { expressjwt as jwt } from "express-jwt";
import jwks from "jwks-rsa";

import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const domain = process.env.AUTH0_DOMAIN!;
const audience = process.env.AUTH0_AUDIENCE!;

// Middleware to validate JWT
const checkJwt = jwt({
  secret: jwks.expressJwtSecret({
    jwksUri: `https://${domain}/.well-known/jwks.json`,
    cache: true,
    rateLimit: true,
  }) as any,
  audience,
  issuer: `https://${domain}/`,
  algorithms: ["RS256"],
});

app.get("/api/public", (req, res) => {
  res.json({ message: "Public endpoint – no token needed." });
});

app.get("/api/private", checkJwt, (req, res) => {
  res.json({
    message: "Private endpoint – token valid!",
    user: (req as any).auth,
  });
});

app.listen(4000, () => console.log("API running on http://localhost:4000"));
