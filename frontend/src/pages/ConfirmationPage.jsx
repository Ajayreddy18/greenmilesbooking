import { Link } from "react-router-dom";
import Layout from "../components/layout/Layout";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useAppStore } from "../store/useAppStore";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { liveApi } from "../services/liveApi";


export default function ConfirmationPage() {
  const {bookingId} = useParams();
  const [latestBooking, setLatestBooking] = useState(null);
  const user = useAppStore((s) => s.user);
  useEffect(() => {
    const loadBooking = async () => {
      console.log("bookingId from URL =", bookingId);

      try {
        const booking = await liveApi.getBookingById(bookingId);

        console.log("Booking Response:", booking);


        setLatestBooking(booking);
      } catch (err) {
        console.error("Booking load failed:", err);
      }
    };

    loadBooking();
  }, [bookingId]);


  if (!latestBooking) {
    return (
      <Layout>
        <Card className="mx-auto max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-bold text-gm-green">No booking found</h1>
          <p className="text-[#1F2937]">Complete a booking to generate your ticket.</p>
          <Link to="/search"><Button>Find Rides</Button></Link>
        </Card>
      </Layout>
    );
  }

  return (
    <Layout>
      <Card className="mx-auto max-w-2xl space-y-5">
        <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-4">
          <div>
            <h1 className="text-2xl font-bold text-gm-green">E-Ticket Confirmed</h1>
            <p className="text-sm text-gm-green-muted">Booking ID: {latestBooking.bookingId}</p>
          </div>
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            {latestBooking.status}
          </span>
        </div>

        <div className="space-y-4 ">
          <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-gm-green-muted">Route</p>
            <p className="text-lg font-semibold text-[#1F2937]">
              {latestBooking.startCity} {"->"} {latestBooking.endCity}
            </p>
            <p className="text-sm text-[#1F2937]">Driver: {latestBooking.driverName}</p>
            <p className="text-sm text-[#1F2937]">Driver Phone: <a href={`tel:${latestBooking.driverPhone}`} className="ml-2 text-blue-600 font-medium">{latestBooking.driverPhone}</a></p>
            <p className="text-sm text-[#1F2937]">Driver Rating: {latestBooking.driverRating || "N/A"} / 5</p>
            <p className="text-sm text-[#1F2937]">License: {latestBooking.licenseNumber }</p>
            <p className="text-sm text-[#1F2937]">Vehicle: {latestBooking.vehicleType?.replaceAll("_"," ").toLowerCase().replace(/\b\w/g, c=>c.toUpperCase())}</p>
            <p className="text-sm text-[#1F2937]">Vehicle Number: {latestBooking.vehicleNumber }</p>
            <p className="text-sm text-[#1F2937]">Fare: ₹{latestBooking.price}</p>
            <p className="text-sm text-[#1F2937]">RC Number: {latestBooking.rcNumber}</p>
            <p className="text-sm text-[#1F2937]">Time: {new Date(latestBooking.startTime).toLocaleString("en-IN",{
              dateStyle: "medium",
              timeStyle: "short",
            })}</p>
            <p className="text-sm text-[#1F2937]">Booked At: {new Date(latestBooking.bookingTime).toLocaleString("en-IN",{
              dateStyle: "medium",
              timeStyle: "short",
            })}</p>
            <p className="text-sm text-[#1F2937]">Seat Number: {latestBooking.seatNumber}</p>
            <p className="text-sm text-[#1F2937]">Payment Status: {latestBooking.paymentMethod}</p>
          </div>

          
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-gm-soft p-4">
          <p className="mb-2 text-xs uppercase tracking-wide text-gm-green-muted">
            Passenger Information
          </p>
          <div className="rounded-lg bg-white px-3 py-2">
            <p className="font-medium">{latestBooking.userName || user?.name || "Passenger"}</p>
            <p className="text-sm text-gray-500">
                Seat {latestBooking.seatNumber}
              </p>
            </div>
          </div>
        

        <div className="flex gap-3">
          <Link to="/tracking"><Button variant="secondary">Track Live</Button></Link>
          <Link to="/dashboard"><Button>Go Dashboard</Button></Link>
          <Link to="/search"><Button variant="outline">Book Another Ride</Button></Link>
          
        </div>
      </Card>
    </Layout>
  );
}