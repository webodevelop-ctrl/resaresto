import { failure, readJson } from "@/lib/http";
import type { GetStaffSession } from "@/lib/session";
import type { SlotsRepository } from "./repository";
import { validateCapacities } from "./validation";

type Dependencies = {
  repository: SlotsRepository;
  getSession: GetStaffSession;
};

const unauthorized = () => failure(401, "Connexion requise.");

export function createSlotsHandlers({ repository, getSession }: Dependencies) {
  const listResponse = async () =>
    Response.json(
      { slots: await repository.list() },
      { headers: { "Cache-Control": "no-store" } },
    );

  return {
    async GET(request: Request): Promise<Response> {
      if (!(await getSession(request))) return unauthorized();

      return listResponse();
    },

    async PUT(request: Request): Promise<Response> {
      if (!(await getSession(request))) return unauthorized();

      const result = validateCapacities(await readJson(request));
      if (!result.ok) return failure(400, result.error);

      if (!(await repository.updateCapacities(result.value))) {
        return failure(404, "Créneau introuvable.");
      }
      return listResponse();
    },
  };
}
