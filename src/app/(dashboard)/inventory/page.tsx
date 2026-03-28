"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import Loader from "@/components/custom-ui/Loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getInventory, updateInventoryStock, type InventoryItem } from "@/libs/actions/inventory.actions";
import { getErrorMessage } from "@/utils/errorMessage";

export default function InventoryPage() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editStock, setEditStock] = useState<Record<string, string>>({});

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await getInventory();
      setItems(data);
      setEditStock((prev) => {
        const next = { ...prev };
        for (const it of data) {
          if (typeof next[it.productId] === "undefined") next[it.productId] = String(it.stock);
        }
        return next;
      });
    } catch (error) {
      toast.error(getErrorMessage(error, "We could not load inventory right now. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => i.productId.toLowerCase().includes(q));
  }, [items, search]);

  const onSave = async (productId: string) => {
    const value = editStock[productId];
    const stock = Number(value);
    if (!Number.isFinite(stock) || stock < 0) {
      toast.error("Stock must be a non-negative number");
      return;
    }

    setSavingId(productId);
    try {
      const res = await updateInventoryStock(productId, stock);
      if (res?.success) {
        toast.success("Stock updated successfully.");
        await refresh();
      } else {
        toast.error(res?.message || "We could not update stock. Please try again.");
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "We could not update stock. Please try again."));
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Inventory</h1>
        <p className="text-gray-600">Manage stock used by checkout and orders.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by productId..." />
        </div>
        <Button type="button" variant="outline" onClick={refresh}>
          Refresh
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Product ID</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Stock</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Reserved</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Available</th>
                <th className="px-6 py-4 text-right font-semibold text-gray-900">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((it) => {
                const available = Math.max(0, (it.stock ?? 0) - (it.reserved ?? 0));
                const isSaving = savingId === it.productId;
                return (
                  <tr key={it.productId} className="border-b border-gray-100">
                    <td className="px-6 py-4 font-medium text-gray-900">{it.productId}</td>
                    <td className="px-6 py-4">
                      <Input
                        type="number"
                        min={0}
                        value={editStock[it.productId] ?? String(it.stock)}
                        onChange={(e) => setEditStock((prev) => ({ ...prev, [it.productId]: e.target.value }))}
                        disabled={isSaving}
                      />
                    </td>
                    <td className="px-6 py-4 text-gray-700">{it.reserved ?? 0}</td>
                    <td className="px-6 py-4 text-gray-700">{available}</td>
                    <td className="px-6 py-4 text-right">
                      <Button type="button" disabled={isSaving} onClick={() => onSave(it.productId)}>
                        {isSaving ? "Saving..." : "Save"}
                      </Button>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No inventory items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
