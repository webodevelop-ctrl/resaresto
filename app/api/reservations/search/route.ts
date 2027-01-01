import { searchCustomers } from "@/lib/customer-search";
import { createGetHandler } from "./handler";

export const GET = createGetHandler({ searchCustomers });
