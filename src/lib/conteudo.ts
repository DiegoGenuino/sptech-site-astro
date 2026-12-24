import { getCollection, type CollectionKey } from 'astro:content';

/** Itens de uma coleção, na ordem definida pelo campo "ordem". */
export async function emOrdem<K extends CollectionKey>(nome: K) {
  const itens = await getCollection(nome);
  return itens.map((i) => i.data as any).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
}
