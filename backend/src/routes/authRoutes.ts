import { Router } from "express";
import { loginController } from "../controllers/authController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { validate } from "../middlewares/validate.js";
import { loginSchema } from "../schemas/authSchema.js";
import { cookieOptions } from "../config.js";
import { AppError } from "../errors/AppError.js";
import {
  authenticateCookie,
  revokeSession,
} from "../services/sessionService.js";
import { disconnectSession } from "../websocket/index.js";
export const authRoutes = Router();
authRoutes.post("/login", validate({ body: loginSchema }), loginController);
authRoutes.get("/me", authenticate, (request, response) => {
  response.json({ usuario: request.user });
});
authRoutes.post("/logout", async (request, response) => {
  try {
    const { jti, expiresAt } = await authenticateCookie(request.headers.cookie);
    await revokeSession(jti, expiresAt);
    disconnectSession(jti);
  } catch (error) {
    // Sessão ausente ou já inválida: basta limpar o cookie.
    if (!(error instanceof AppError)) throw error;
  }
  response.clearCookie("access_token", cookieOptions);
  response.status(204).end();
});
