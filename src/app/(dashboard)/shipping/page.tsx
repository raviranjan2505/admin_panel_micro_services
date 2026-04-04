"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import Loader from "@/components/custom-ui/Loader";
import PaginationControls from "@/components/custom-ui/PaginationControls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { listShipments, updateShipmentStatus, type Shipment } from "@/libs/actions/shipping.actions";
import { getErrorMessage } from "@/utils/errorMessage";

const statuses = ["Pending", "Shipped", "In Transit", "Out for Delivery", "Delivered", "Returned"] as const;
const DEFAULT_PAGE_SIZE = 20;

export default function ShippingPage() {
  const [loading, setLoading] = useState(true);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [statusDraft, setStatusDraft] = useState<Record<number, string>>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await listShipments();
      setShipments(data);
      setStatusDraft((prev) => {
        const next = { ...prev };
        for (const s of data) {
          if (typeof next[s.id] === "undefined") next[s.id] = s.status;
        }
        return next;
      });
    } catch (error) {
      toast.error(getErrorMessage(error, "We could not load shipments right now. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return shipments;
    return shipments.filter((s) => String(s.orderId).includes(q) || String(s.id).includes(q) || String(s.trackingNumber || "").toLowerCase().includes(q));
  }, [shipments, search]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(filtered.length / pageSize)), [filtered.length, pageSize]);

  const paginatedShipments = useMemo(() => {
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize, totalPages]);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 lg:p-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Shipping</h1>
        <p className="text-gray-600">View shipments and update statuses.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1">
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by orderId, shipmentId, tracking..."
          />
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
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Shipment ID</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Order ID</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Courier</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Tracking</th>
                <th className="px-6 py-4 text-left font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-right font-semibold text-gray-900">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedShipments.map((s) => {
                const draft = statusDraft[s.id] ?? s.status;
                const isUpdating = updatingId === s.id;
                return (
                  <tr key={s.id} className="border-b border-gray-100">
                    <td className="px-6 py-4 font-medium text-gray-900">{s.id}</td>
                    <td className="px-6 py-4 text-gray-700">{s.orderId}</td>
                    <td className="px-6 py-4 text-gray-700">{s.courier}</td>
                    <td className="px-6 py-4 text-gray-700">{s.trackingNumber ?? "N/A"}</td>
                    <td className="px-6 py-4">
                      <Select value={draft} onValueChange={(v) => setStatusDraft((prev) => ({ ...prev, [s.id]: v }))}>
                        <SelectTrigger className="w-56">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          {statuses.map((st) => (
                            <SelectItem key={st} value={st}>
                              {st}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        type="button"
                        disabled={isUpdating}
                        onClick={async () => {
                          setUpdatingId(s.id);
                          try {
                            const res = await updateShipmentStatus(s.id, draft);
                            if (res?.success) {
                              toast.success("Shipment status updated successfully.");
                              await refresh();
                            } else {
                              toast.error(res?.message || "We could not update shipment status. Please try again.");
                            }
                          } catch (error) {
                            toast.error(getErrorMessage(error, "We could not update shipment status. Please try again."));
                          } finally {
                            setUpdatingId(null);
                          }
                        }}
                      >
                        {isUpdating ? "Updating..." : "Update"}
                      </Button>
                    </td>
                  </tr>
                );
              })}

              {paginatedShipments.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    No shipments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <PaginationControls
          page={Math.min(page, totalPages)}
          pageSize={pageSize}
          totalCount={filtered.length}
          totalPages={totalPages}
          currentCount={paginatedShipments.length}
          itemLabel="shipments"
          isLoading={loading || updatingId !== null}
          onPageChange={(nextPage) => setPage(nextPage)}
          onPageSizeChange={(nextPageSize) => {
            setPage(1);
            setPageSize(nextPageSize);
          }}
        />
      </div>
    </div>
  );
}
