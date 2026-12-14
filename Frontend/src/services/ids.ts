/**
 * Normalização de identificador para o shape do cliente.
 *
 * O backend (Mongoose) pode entregar `_id` (listas via `.lean()`) ou `id`
 * (documents serializados). Para um shape único no cliente, garantimos
 * sempre `id` (string do ObjectId) — usado em chaves de React e em
 * payloads de escrita (reviews, respostas, upvotes).
 *
 * Também normaliza `author` (populate devolve `_id`), já que o tipo
 * `PublicUser` espera `id`.
 */
type HasId = { _id?: unknown; id?: unknown };

function toId(raw: unknown): string {
  if (raw == null) return '';
  if (typeof raw === 'string') return raw;
  if (typeof raw === 'number' || typeof raw === 'bigint') return raw.toString();
  if (typeof raw === 'object' && raw !== null) {
    const value = raw as { toString?: () => string };
    if (typeof value.toString === 'function') return value.toString();
  }
  return '';
}

/**
 * Garante `id` no documento e, quando houver, no `author` populado.
 * Clone raso — o `author` aninhado é mutado in-place (objeto de resposta).
 */
export function withId<T extends HasId>(item: T): T & { id: string } {
  const out = { ...item } as T & { id: string };
  out.id = toId(item.id ?? item._id);

  const record = out as unknown as Record<string, unknown>;
  const author = record.author;
  if (author && typeof author === 'object') {
    const a = author as Record<string, unknown>;
    if (a.id == null && a._id != null) a.id = toId(a._id);
  }
  return out;
}

export function withIds<T extends HasId>(
  items: T[] | null | undefined,
): (T & { id: string })[] {
  return (items ?? []).map(withId);
}
