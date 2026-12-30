export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 400, code = "APP_ERROR") {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class SoldOutError extends AppError {
  constructor(message = "Désolé, il ne reste plus assez de places disponibles pour ce tarif.") {
    super(message, 409, "SOLD_OUT");
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Ressource introuvable.") {
    super(message, 404, "NOT_FOUND");
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Accès non autorisé.") {
    super(message, 401, "UNAUTHORIZED");
  }
}

export class InvalidSignatureError extends AppError {
  constructor(message = "Signature de sécurité invalide.") {
    super(message, 401, "INVALID_SIGNATURE");
  }
}
