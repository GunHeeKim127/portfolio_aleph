import "server-only";
import { authDB, databaseError } from "./auth/database";

export async function getPrivateItems(accountID: string) {
  const { data, error } = await authDB().from("portfolio_private_items")
    .select("id, category, title, description, created_at")
    .eq("account_id", accountID).order("id");
  databaseError(error);
  return data ?? [];
}
