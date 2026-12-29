import "server-only";
export type AuthenticatedUser = {
  id: string;
  email: string;
  displayName: string | null;
};

export class ResourceNotFoundError extends Error {
  constructor() {
    super("Resource not found.");
    this.name = "ResourceNotFoundError";
  }
}

export function assertResourceOwner(
  actor: AuthenticatedUser,
  ownerUserId: string,
): void {
  if (actor.id !== ownerUserId) throw new ResourceNotFoundError();
}
