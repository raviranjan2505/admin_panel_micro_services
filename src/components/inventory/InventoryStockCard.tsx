"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getInventoryByProduct, updateInventoryStock, type InventoryItem } from "@/libs/actions/inventory.actions";

export default function InventoryStockCard({
  productId,
  onStockSynced,
}: {
  productId: string | number;
  onStockSynced?: (stock: number) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [inv, setInv] = useState<InventoryItem | null>(null);
  const [stockInput, setStockInput] = useState("");

  const available = useMemo(() => {
    const stock = inv?.stock ?? 0;
    const reserved = inv?.reserved ?? 0;
    return Math.max(0, stock - reserved);
  }, [inv]);

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await getInventoryByProduct(productId);
      setInv(data);
      setStockInput(String(data?.stock ?? ""));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [String(productId)]);

  const onSave = async () => {
    const stock = Number(stockInput);
    if (!Number.isFinite(stock) || stock < 0) {
      toast.error("Stock must be a non-negative number");
      return;
    }

    setSaving(true);
    try {
      const res = await updateInventoryStock(productId, stock);
      if (res?.success) {
        toast.success("Inventory stock updated");
        await refresh();
        onStockSynced?.(stock);
      } else {
        toast.error(res?.message || "Failed to update inventory stock");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-gray-900">Inventory Stock</p>
          <p className="text-xs text-gray-600">This stock is used by checkout/reserve/deduct.</p>
        </div>
        <Button type="button" variant="outline" disabled={loading || saving} onClick={refresh}>
          Refresh
        </Button>
      </div>

      {loading ? (
        <p className="mt-3 text-sm text-gray-600">Loading inventory…</p>
      ) : (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="space-y-1">
            <p className="text-xs text-gray-600">Stock</p>
            <Input
              type="number"
              value={stockInput}
              onChange={(e) => setStockInput(e.target.value)}
              placeholder="0"
              min={0}
              disabled={saving}
            />
          </div>

          <div className="space-y-1">
            <p className="text-xs text-gray-600">Reserved</p>
            <Input value={String(inv?.reserved ?? 0)} disabled />
          </div>

          <div className="space-y-1">
            <p className="text-xs text-gray-600">Available</p>
            <Input value={String(available)} disabled />
          </div>

          <div className="md:col-span-3 flex justify-end">
            <Button type="button" disabled={saving} onClick={onSave}>
              {saving ? "Saving..." : "Update Stock"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

