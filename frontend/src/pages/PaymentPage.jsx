import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/layout/Layout";
import Card from "../components/ui/Card";
import Select from "../components/ui/Select";
import Button from "../components/ui/Button";
import { liveApi } from "../services/liveApi";
import { useAppStore } from "../store/useAppStore";
import { currency } from "../utils/format";

export default function PaymentPage() {
  const [method, setMethod] = useState("razorpay");
  const nav = useNavigate();
  const addBooking = useAppStore((s) => s.addBooking);
  const ride = useAppStore((s) => s.selectedRide);
  const seats = useAppStore((s) => s.selectedSeats);
  const passengerDetails = useAppStore((s) => s.passengerDetails);
  const user = useAppStore((s) => s.user);
  const clearBookingDraft = useAppStore((s) => s.clearBookingDraft);
  const notify = useAppStore((s) => s.notify);
  const total = (ride?.price || 0) * seats.length ;

  const pay = async () => {
    if (!ride || seats.length === 0) {
      notify("Select ride and seats before payment", "warning");
      nav("/search");
      return;
    }
    try {
      const order = await liveApi.createRazorpayOrder(total);
      const options = {
        key: order.key,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,

        name: "GreenMiles",
        description: "Ride Booking",


        handler: async function (response){
          await handlePaymentSuccess(response);
        },

        modal: {
          ondismiss: function() {
            notify("Payment cancelled", "warning");
          },
        },

        theme : {
            color: "#16a34a",
        },
      };
      if (!window.Razorpay) {
        notify("Razorpay SDK not loaded", "alert");
        return;
      }
      const razorpay = new window.Razorpay(options);
      razorpay.open();
    
    }catch (err) {
      notify(err?.response?.data?.message || "Payment failed", "alert");
    }
  };

  const handlePaymentSuccess = async (response) => {
    try {

      let createdBookingId = null;

      for (const seatLabel of seats) {
        const seatNo = 
        Number(String(seatLabel).replace(/\D/g, "")) + 1 || 1;
        
        const booking = await liveApi.createBooking({
          userId: user?.id,
          rideId: Number(ride.id),
          pickupPointId: 1,
          dropPointId: 7,
          seatNumber: seatNo,
          paymentMethod: "RAZORPAY",
          paymentId: response.razorpay_payment_id,
        });

        console.log("BOOKING RESPONSE =", booking);
        
        createdBookingId = booking.bookingId;

        addBooking({
          id: String(booking.bookingId),
          ride,
          seats: [seatLabel],
          passengerDetails,
          status: String(booking.status || "CONFIRMED").toLowerCase(),
          rideStatus: booking.rideStatus || "ACTIVE",
          paymentMethod: "RAZORPAY",
          paymentId: response.razorpay_payment_id,
          amountPaid: ride?.price || 0,
          bookedAt: booking.bookingTime || new Date().toISOString(),
        });
        
      }

      console.log("Navigating with bookingId =", createdBookingId);
      clearBookingDraft();
      notify("Payment successful", "success");
      nav(`/confirmation/${createdBookingId}`);
    } catch (err) {
      console.error("FULL BOOKING ERROR: ",err);
      console.error("RESPONSE: ",err?.response);
      console.error("DATA: ",err?.response?.data);
      notify(err?.response?.data?.message || "Booking failed", "alert");
    }
  };

  return (
    <Layout>
      <Card className="mx-auto max-w-2xl space-y-4">
        <h1 className="text-2xl font-semibold">Payment</h1>
        <div className="rounded-xl border border-[#E5E7EB] bg-gm-soft p-3 text-sm">
          <p className="font-medium text-[#1F2937]">
            {ride?.from} → {ride?.to} · Seats: {seats.join(", ")}
          </p>
          <p className="text-gm-green">Total payable: {currency(total)}</p>
        </div>

        <Select label="Payment method" value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="razorpay">Razorpay</option>
        </Select>

        <div className="flex gap-2">
          <Button onClick={pay}>Pay Now</Button>
          <Button variant="outline" onClick={() => nav("/booking")}>
            Back
          </Button>
        </div>
      </Card>
    </Layout>
  );
}