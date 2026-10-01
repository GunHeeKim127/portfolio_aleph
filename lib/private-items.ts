import "server-only";
import { authDB, databaseError } from "./auth/database";

export type PrivateItem = {
  id: number;
  category: string;
  title: string;
  description: string;
  created_at: string;
};

export type PrivateItemInput = Pick<PrivateItem, "category" | "title" | "description">;

export async function getPrivateItems(accountID: string) {
  const { data, error } = await authDB().from("portfolio_private_items")
    .select("id, category, title, description, created_at")
    .eq("account_id", accountID).order("id");
  databaseError(error);
  return (data ?? []) as PrivateItem[];
}

export async function createPrivateItem(accountID: string, input: PrivateItemInput) {
  const { data, error } = await authDB().from("portfolio_private_items")
    .insert({ account_id: accountID, ...input })
    .select("id, category, title, description, created_at").single();
  databaseError(error);
  return data as PrivateItem;
}

export async function updatePrivateItem(accountID: string, itemID: number, input: PrivateItemInput) {
  const { data, error } = await authDB().from("portfolio_private_items")
    .update(input)
    .eq("id", itemID).eq("account_id", accountID)
    .select("id, category, title, description, created_at").maybeSingle();
  databaseError(error);
  return data as PrivateItem | null;
}

export async function deletePrivateItem(accountID: string, itemID: number) {
  const db = authDB();
  const { count, error: countError } = await db.from("portfolio_private_items")
    .select("id", { count: "exact", head: true }).eq("account_id", accountID);
  databaseError(countError);
  if ((count ?? 0) <= 3) return { status: "minimum" as const };

  const { data, error } = await db.from("portfolio_private_items")
    .delete().eq("id", itemID).eq("account_id", accountID).select("id").maybeSingle();
  databaseError(error);
  return data ? { status: "deleted" as const } : { status: "missing" as const };
}
