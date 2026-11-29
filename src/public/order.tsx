/**
 * «Mi orden»: el cliente va agregando platillos y, cuando llega el mesero, le enseña la lista.
 * No se envía a ningún lado ni se paga nada: solo vive en el celular del cliente
 * (localStorage, una lista por sucursal). Si el navegador no deja guardar, funciona igual
 * mientras la página esté abierta.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Currency } from '../lib/types';

export interface OrderItem {
  /** Producto + tamaño/variante + opción: dos iguales se suman en una sola línea. */
  key: string;
  id: string;
  /** Nombre en español (así lo lee el mesero) y, si el cliente usa inglés, también en inglés. */
  nombre: string;
  nombreEn?: string;
  /** Tamaño o variante (Chica, Pinta, Jarra…), en español. */
  variante?: string;
  /** Sabor u opción elegida, en español. */
  opcion?: string;
  precio: number | null;
  moneda: Currency;
  qty: number;
}

type NewItem = Omit<OrderItem, 'key' | 'qty'>;

interface OrderApi {
  items: OrderItem[];
  count: number;
  total: number;
  add(item: NewItem): void;
  change(key: string, delta: number): void;
  clear(): void;
  qtyOf(id: string): number;
}

const Ctx = createContext<OrderApi | null>(null);

const keyOf = (i: NewItem) => [i.id, i.variante ?? '', i.opcion ?? ''].join('|');

function read(storeKey: string): OrderItem[] {
  try {
    const raw = localStorage.getItem(storeKey);
    const list = raw ? (JSON.parse(raw) as OrderItem[]) : [];
    return Array.isArray(list) ? list.filter((i) => i && i.key && i.qty > 0) : [];
  } catch {
    return [];
  }
}

export function OrderProvider({ branchId, children }: { branchId: string; children: ReactNode }) {
  const storeKey = `ochentos-orden-${branchId}`;
  const [items, setItems] = useState<OrderItem[]>(() => read(storeKey));

  useEffect(() => {
    try { localStorage.setItem(storeKey, JSON.stringify(items)); } catch { /* sin almacenamiento: solo en memoria */ }
  }, [items, storeKey]);

  const add = useCallback((item: NewItem) => {
    const key = keyOf(item);
    setItems((list) => {
      const found = list.find((i) => i.key === key);
      return found ? list.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i)) : [...list, { ...item, key, qty: 1 }];
    });
  }, []);
  const change = useCallback((key: string, delta: number) => {
    setItems((list) => list.map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0));
  }, []);
  const clear = useCallback(() => setItems([]), []);

  const api = useMemo<OrderApi>(() => ({
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((n, i) => n + (i.precio ?? 0) * i.qty, 0),
    add,
    change,
    clear,
    qtyOf: (id: string) => items.filter((i) => i.id === id).reduce((n, i) => n + i.qty, 0),
  }), [items, add, change, clear]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useOrder(): OrderApi {
  const v = useContext(Ctx);
  if (!v) throw new Error('useOrder fuera de OrderProvider');
  return v;
}
