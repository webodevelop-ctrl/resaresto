import { findCredentials } from "@/lib/users";
import { createPostHandler, deleteHandler } from "./handler";

export const POST = createPostHandler({ findCredentials });
export const DELETE = deleteHandler;
