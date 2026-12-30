import { supabase } from "../lib/supabase";

export async function verificarAcessoComprador(email: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("compradores")
    .select("ativo")
    .ilike("email", email.trim())
    .eq("ativo", true)
    .maybeSingle();

  if (error) {
    console.error("Erro ao verificar acesso:", error.message);
    return false;
  }

  return Boolean(data?.ativo);
}