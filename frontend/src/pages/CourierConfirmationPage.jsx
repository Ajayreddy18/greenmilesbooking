import { Link } from "react-router-dom";

import Layout from "../components/layout/Layout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAppStore } from "../store/useAppStore";
import { useNavigate } from "react-router-dom";
import { liveApi } from "../services/liveApi";

export default function CourierConfirmationPage() {
  const order = useAppStore((s) => s.selectedCourierOrder);

  const nav = useNavigate();
  const notify = useAppStore((s) => s.notify);

  const payCourier = async () => {
    try{
      const razorpayOrder = await liveApi.createRazorpayOrder(order.price);
      const options = {
        key: razorpayOrder.key,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        order_id: razorpayOrder.orderId,

        name: "GreenMiles",
        description: `Courier ${order.awbNumber}`,

        handler: async function (response){

          const updatedOrder = await liveApi.markCourierPaid(
            order.id,
            response.razorpay_payment_id
          );
          useAppStore.getState().updateCourierOrder(order.id,{
            paymentStatus: "PAID",
            paymentId: response.razorpay_payment_id,
            status: updatedOrder?.status || "pickup_pending",

          });

          await liveApi.markCourierPaid(order.id, response.razorpay_payment_id);
          notify("Payment successful! Your courier is confirmed.", "success");
          nav("/courier/tracking"); 
        },

        modal: {
          ondismiss: function() {
            notify("Payment cancelled. Your courier booking is pending until payment is completed.", "warning");
          },
        },

        theme : {
            color: "#16a34a",
        },
      };

      if (!window.Razorpay) {
        notify("Razorpay SDK not loaded. Please try again later.", "alert");
        return;
      }
      const razorpay = new window.Razorpay(options);
      razorpay.open();    
    } catch (err) {
      notify(err?.response?.data?.message || "Payment failed. Please try again.", "alert");
    }
  };

  if (!order) {
    return (
      <Layout>
        <Card className="mx-auto max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-semibold text-gm-green">No courier order found</h1>
          <Link to="/courier">
            <Button>Book Courier</Button>
          </Link>
        </Card>
      </Layout>
    );
  }

  const qrPayload = order.qrToken
    ? JSON.stringify({ kind: "courier", orderId: order.id, awb: order.awbNumber, token: order.qrToken })
    : `greenmiles:courier:${order.id}`;

  return (
    <Layout>
      <Card className="mx-auto max-w-2xl space-y-5">
        <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-4">
          <div>
            <h1 className="text-2xl font-bold text-gm-green">Courier Ticket</h1>
            <p className="text-sm text-gm-green-muted">
              AWB: <span className="font-mono font-semibold text-[#1F2937]">{order.awbNumber || order.id}</span>
            </p>
          </div>
          <span className="rounded-full bg-gm-soft px-3 py-1 text-xs font-semibold text-gm-green">
            {order.status?.replaceAll("_", " ")}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-gm-green-muted">Route</p>
            <p className="text-lg font-semibold text-[#1F2937]">
              {order.pickup || "Pickup"} {"->"} {order.drop || "Drop"}
            </p>
            <p className="text-sm text-[#1F2937]">Weight: {order.weight} kg</p>
            <p className="text-sm text-[#1F2937]">Distance: {order.distanceKm.toFixed(1)} km</p>
            {order.packageCategory && (
              <p className="text-sm text-[#1F2937]">Category: {order.packageCategory.replaceAll("_", " ")}</p>
            )}
            {order.pickupSlotLabel && <p className="text-sm text-[#6B7280]">Slot: {order.pickupSlotLabel}</p>}
            {order.driverName && (
              <p className="text-sm text-[#1F2937]">
                Partner: {order.driverName}
                {order.partnerVehicleHint ? ` · ${order.partnerVehicleHint}` : ""}
              </p>
            )}
            <p className="text-sm font-bold text-gm-green">Total: Rs. {order.price}</p>
          </div>

          <div className="grid place-items-center rounded-xl border border-dashed border-[#E5E7EB] bg-[#F9FAFB] p-4">
            <div className="rounded-lg border border-[#E5E7EB] bg-white p-4">
              <Button onClick={payCourier}>
                Pay Rs. {order.price}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Link to="/courier/tracking">
            <Button variant="secondary">Track Courier</Button>
          </Link>
          <Link to="/courier">
            <Button variant="outline">Book Another</Button>
          </Link>
        </div>
      </Card>
    </Layout>
  );
}

