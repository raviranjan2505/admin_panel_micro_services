"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Separator } from "@/components/ui/separator";
import Loader from "@/components/custom-ui/Loader";
import { DataTable } from "@/components/custom-ui/DataTable";
import { getOrderById, updateOrderStatus } from "@/libs/actions/orders.actions";
import { OrderType, OrderStatusType } from "@/libs/types";
import { orderItemColumns } from "@/components/orderItemDetails/OrderItemColumns";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { createShipmentForUser, getShipmentByOrderId, updateShipmentStatus, type Shipment } from "@/libs/actions/shipping.actions";
import { Input } from "@/components/ui/input";
import InlineLoader from "@/components/custom-ui/InlineLoader";

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params.orderId as string;

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<OrderType | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<OrderStatusType>("PENDING");

  const [shipmentLoading, setShipmentLoading] = useState(true);
  const [shipmentSaving, setShipmentSaving] = useState(false);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [courier, setCourier] = useState("Delhivery");
  const [shipmentStatus, setShipmentStatus] = useState<string>("Pending");

  useEffect(() => {
    if (!orderId) return;

    getOrderById(orderId)
      .then((data) => {
        setOrder(data);
        setCurrentStatus(data?.status || "PENDING");
      })
      .finally(() => setLoading(false));
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;

    (async () => {
      setShipmentLoading(true);
      try {
        const s = await getShipmentByOrderId(orderId);
        setShipment(s);
        setShipmentStatus(s?.status || "Pending");
      } finally {
        setShipmentLoading(false);
      }
    })();
  }, [orderId]);

  const handleStatusUpdate = async () => {
    if (!order) return;

    setStatusLoading(true);

    const ok = await updateOrderStatus(order.id, currentStatus);

    if (ok) {
      toast.success("Order status updated successfully");
      setOrder({ ...order, status: currentStatus });
    } else {
      toast.error("Failed to update order status");
    }

    setStatusLoading(false);
  };

  if (loading) return <Loader />;
  if (!order) return <p className="px-10 py-5">Order not found.</p>;

  return (
    <div className="px-10 py-5">
      <p className="text-heading2-bold mb-3">Order #{order.id}</p>

      {/* ORDER SUMMARY CARD */}
      <div className="border rounded-lg p-5 bg-white shadow grid grid-cols-2 gap-4">

        {/* LEFT SECTION */}
        <div>
          <p><strong>User ID:</strong> {order.userId}</p>

          <div className="mt-2">
            <p><strong>Status:</strong></p>

            <div className="flex items-center gap-3 mt-1">
              <Select
                value={currentStatus}
                onValueChange={(value) => setCurrentStatus(value as OrderStatusType)}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Change status" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="PENDING">PENDING</SelectItem>
                  <SelectItem value="CREATED">CREATED</SelectItem>
                  <SelectItem value="PAID">PAID</SelectItem>
                  <SelectItem value="FULFILLED">FULFILLED</SelectItem>
                  <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                  <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                </SelectContent>
              </Select>

              <Button onClick={handleStatusUpdate} disabled={statusLoading}>
                {statusLoading ? "Updating..." : "Update"}
              </Button>
            </div>
          </div>

          <p className="mt-2">
            <strong>Coupon:</strong> {order.couponCode ?? "No coupon"}
          </p>
        </div>

        {/* RIGHT SECTION */}
        <div>
          <p><strong>Subtotal:</strong> ₹ {order.subtotal}</p>
          <p><strong>Discount:</strong> ₹ {order.discount}</p>
          <p><strong>Total Amount:</strong> ₹ {order.totalAmount}</p>
        </div>

        {/* DATES */}
        <div>
          <p><strong>Payment ID:</strong> {order.paymentId ?? "N/A"}</p>
          <p><strong>Created At:</strong> {new Date(order.createdAt).toLocaleString()}</p>
          <p><strong>Updated At:</strong> {new Date(order.updatedAt).toLocaleString()}</p>
        </div>
      </div>

      <Separator className="my-6" />

      {/* SHIPPING */}
      <p className="text-heading3-bold mb-3">Shipping</p>
      <div className="border rounded-lg p-5 bg-white shadow space-y-4">
        {shipmentLoading ? (
          <InlineLoader label="Loading shipment..." />
        ) : shipment ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p>
                <strong>Courier:</strong> {shipment.courier}
              </p>
              <p>
                <strong>Tracking:</strong> {shipment.trackingNumber ?? "N/A"}
              </p>
              <p>
                <strong>Shipment ID:</strong> {shipment.id}
              </p>
            </div>
            <div>
              <p className="mb-1">
                <strong>Status:</strong>
              </p>
              <div className="flex items-center gap-3">
                <Select value={shipmentStatus} onValueChange={(v) => setShipmentStatus(v)}>
                  <SelectTrigger className="w-56">
                    <SelectValue placeholder="Change shipment status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Shipped">Shipped</SelectItem>
                    <SelectItem value="In Transit">In Transit</SelectItem>
                    <SelectItem value="Out for Delivery">Out for Delivery</SelectItem>
                    <SelectItem value="Delivered">Delivered</SelectItem>
                    <SelectItem value="Returned">Returned</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  disabled={shipmentSaving}
                  onClick={async () => {
                    setShipmentSaving(true);
                    try {
                      const res = await updateShipmentStatus(shipment.id, shipmentStatus);
                      if (res?.success) {
                        toast.success("Shipment status updated");
                        setShipment(res.data as Shipment);
                      } else {
                        toast.error(res?.message || "Failed to update shipment status");
                      }
                    } finally {
                      setShipmentSaving(false);
                    }
                  }}
                >
                  {shipmentSaving ? "Updating..." : "Update"}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">No shipment created for this order yet.</p>
            <div className="flex flex-col md:flex-row gap-3 items-end">
              <div className="w-full md:w-64 space-y-1">
                <p className="text-xs text-gray-600">Courier</p>
                <Input value={courier} onChange={(e) => setCourier(e.target.value)} placeholder="Courier name" />
              </div>
              <Button
                type="button"
                disabled={shipmentSaving}
                onClick={async () => {
                  setShipmentSaving(true);
                  try {
                    const res = await createShipmentForUser(order.id, order.userId, courier);
                    if (res?.success) {
                      toast.success("Shipment created");
                      setShipment(res.data as Shipment);
                      setShipmentStatus((res.data as Shipment)?.status || "Pending");
                    } else {
                      toast.error(res?.message || "Failed to create shipment");
                    }
                  } finally {
                    setShipmentSaving(false);
                  }
                }}
              >
                {shipmentSaving ? "Creating..." : "Create Shipment"}
              </Button>
            </div>
          </div>
        )}
      </div>

      <Separator className="my-6" />

      {/* ORDER ITEMS TABLE */}
      <p className="text-heading3-bold mb-3">Order Items</p>

      <DataTable
        columns={orderItemColumns}
        data={order.items}
        searchKey="productId"
      />
    </div>
  );
}
