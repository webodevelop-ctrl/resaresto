import { insertUser } from "@/lib/users";
import { createPostHandler } from "./handler";

export const POST = createPostHandler({ insertUser });
