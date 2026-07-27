import { useEffect, useState } from "react";
import { Car, CircleDollarSign, ClipboardList, Package, Route, Users } from "lucide-react";
import { Link } from "react-router-dom";
import RoleDashboardLayout from "../../layouts/RoleDashboardLayout";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import { useAppStore } from "../../store/useAppStore";
import { liveApi } from "../../services/liveApi";
import { MessageCircle } from "lucide-react";
const items = [
  { to: "/driver", label: "Overview", icon: Route },
  { to: "/driver/portal", label: "KYC & Create Ride", icon: Car },
  { to: "/driver", label: "Passengers", icon: Users },
];

export default function DriverDashboardPage() {
  const user = useAppStore((s) => s.user);
  const notify = useAppStore((s) => s.notify);
  const [rides, setRides] = useState([]);
  const [courierOrders, setCourierOrders] = useState([]);
  const [passengers, setPassengers] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  useEffect(() => {
    const loadDashboard = async () => {

      if (!user?.id) return;

      try {

        const data =
          await liveApi.getDriverDashboard(user.id);

        console.log("DASHBOARD RESPONSE: ",data)

        setDashboard(data);

      } catch(err) {

        console.error("DASHBOARD ERROR:",err)
        setDashboard(null);

      }
    };

  loadDashboard();

}, [user?.id]);
  const [page, setPage] = useState(1);

  const ridesPerPage = 5;

  const startIndex = (page - 1) * ridesPerPage;
  const endIndex = startIndex + ridesPerPage;

  const displayedRides = rides.slice(startIndex, endIndex);

  const totalPages = Math.ceil(rides.length / ridesPerPage);
  useEffect(() => {
    const loadPassengers = async () => {

      if (!user?.id) return;

      try {

        const data =
          await liveApi.getDriverPassengers(user.id);

        console.log("PASSENGERS API RESPONSE:", data)

        setPassengers(data);

      } catch {

        setPassengers([]);

      }
    };

    loadPassengers();

  }, [user?.id]);

  useEffect(() => {
    const load = async () => {
      if (!user?.id) return;
      try {
        const apiRides = await liveApi.getDriverRides(user.id);
        setRides(
          apiRides.map((r) => ({
            id: String(r.rideId),
            from: r.from,
            to: r.to,
            rideStatus: r.status,
            date: r.startTime ? new Date(r.startTime).toISOString().slice(0, 10) : "",
            time: r.startTime ? new Date(r.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
            approvalStatus: String(r.status || "").toLowerCase() === "active" ? "approved" : "pending",
          }))
        );
      } catch {
        setRides([]);
      }
    };
    load();
  }, [user?.id]);

  useEffect(() => {
    const loadCourier = async () => {
      if (!user?.id) return;
      try {
        const orders = await liveApi.getDriverCourierOrders(user.id);
        setCourierOrders(orders);
      } catch {
        setCourierOrders([]);
      }
    };
    loadCourier();
  }, [user?.id]);

  const nextStatus = (current) => ({
    partner_assigned: "en_route_pickup",
    en_route_pickup: "picked_up",
    picked_up: "in_transit",
    in_transit: "out_for_delivery",
    out_for_delivery: "delivered",
  }[current]);

  const advanceCourier = async (order) => {
    const next = nextStatus(order.status);
    if (!next) return;
    try {
      await liveApi.updateDriverCourierOrderStatus(user.id, Number(order.id), next);
      const refreshed = await liveApi.getDriverCourierOrders(user.id);
      setCourierOrders(refreshed);
      notify(`Courier moved to ${next.replaceAll("_", " ")}`, "success");
    } catch (err) {
      notify(err?.response?.data?.message || "Unable to update courier status", "alert");
    }
  };

  const sendGpsPing = async (order) => {
    try {
      const lat = 17.44 + (Math.random() - 0.5) * 0.04;
      const lng = 78.37 + (Math.random() - 0.5) * 0.04;
      await liveApi.postDriverTracking({
        driverId: user.id,
        courierOrderId: Number(order.id),
        latitude: lat,
        longitude: lng,
      });
      notify("GPS ping sent for courier tracking", "success");
    } catch (err) {
      notify(err?.response?.data?.message || "Unable to send GPS ping", "alert");
    }
  };

  return (
    <RoleDashboardLayout title="Driver Dashboard" subtitle="Manage rides, passengers, and earnings." items={items}>
      <div className="grid gap-4 md:grid-cols-4">
        <Card><p className="text-xs text-[#6B7280]">Active rides</p><p className="text-2xl font-bold text-gm-navy">{dashboard?.activeRides ?? 0}</p></Card>
        <Card><p className="text-xs text-[#6B7280]">Completed rides</p><p className="text-2xl font-bold text-gm-green">{dashboard?.completedRides ?? 0}</p></Card>
        <Card><p className="text-xs text-[#6B7280]">Courier jobs</p><p className="text-2xl font-bold text-gm-navy">{courierOrders.length}</p></Card>
        <Card><p className="text-xs text-[#6B7280]">Today earnings</p><p className="text-2xl font-bold text-gm-green">Rs. {dashboard?.totalEarnings ?? 0}</p></Card>
      </div>

      <Card className="border-violet-100 bg-violet-50/30">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy">
          <Package className="h-4 w-4 text-violet-700" /> Assigned Courier Jobs
        </h2>
        <div className="space-y-2">
          {courierOrders.map((o) => (
            <div key={o.id} className="rounded-xl border border-[#E5E7EB] bg-white p-3 text-sm">
              <p className="font-mono text-xs text-violet-700">{o.awbNumber || o.id}</p>
              <p className="font-semibold text-[#1F2937]">{o.pickup} → {o.drop}</p>
              <p className="text-[#6B7280]">{o.status.replaceAll("_", " ")} · Rs. {o.price}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {nextStatus(o.status) && <Button onClick={() => advanceCourier(o)}>Mark {nextStatus(o.status).replaceAll("_", " ")}</Button>}
                {!["pickup_pending", "delivered", "cancelled"].includes(o.status) && (
                  <Button variant="outline" onClick={() => sendGpsPing(o)}>Send GPS Ping</Button>
                )}
              </div>
            </div>
          ))}
          {!courierOrders.length && <p className="text-sm text-[#6B7280]">No courier jobs assigned yet.</p>}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy"><ClipboardList className="h-4 w-4" /> Active Rides</h2>
          <div className="space-y-2">
            {displayedRides.map((r) => (
              <div key={r.id} className="rounded-xl border border-[#E5E7EB] p-3 text-sm">
                <p className="font-semibold text-[#1F2937]">{r.from} → {r.to}</p>
                <p className="text-[#6B7280]">{r.date} {r.time}</p>
                <Badge type={r.rideStatus === "ACTIVE" ? "success" : r.rideStatus === "rejected" ? "alert" : "warning"}>
                  {r.rideStatus}
                </Badge>
              </div>
            ))}
            {!rides.length && <p className="text-sm text-[#6B7280]">No driver rides yet.</p>}
            {rides.length > ridesPerPage && (
              <div className="mt-4 flex items-center justify-between">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>

                <span className="text-sm text-gray-500">
                  Page {page} of {totalPages}
                </span>

                <Button
                  variant="outline"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy"><Users className="h-4 w-4" /> Passenger List (UI)</h2>
            {passengers.map((p) => (
              <div
                key={p.bookingId}
                className="mb-2 rounded-xl border border-[#E5E7EB] bg-white p-3 text-sm"
              >
                <p className="font-semibold">
                  {p.passengerName}
                </p>

                <p>
                  Seat {p.seatNumber}
                </p>

                <p>
                  {p.startCity} → {p.endCity}
                </p>

                <p>
                  {p.passengerPhone}
                </p>
              </div>
            ))}

            {passengers.length ===0 &&(
              <p className="text-sm text-gray-500">
                No passengers booked yet.
              </p>
            )}
            
          <div className="mt-4">
            <Link to="/driver/portal"><Button><Car className="mr-1 h-4 w-4" /> Open KYC & Ride Creation</Button></Link>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy"><CircleDollarSign className="h-4 w-4" /> Earnings Trend (Static UI)</h2>
        <div className="grid h-32 grid-cols-7 items-end gap-2">
          {[38, 62, 44, 79, 58, 88, 71].map((v, i) => (
            <div key={i} className="rounded-t bg-gm-green/80 transition hover:bg-gm-green" style={{ height: `${v}%` }} />
          ))}
        </div>
      </Card>
      <a
        href="https://wa.me/919963850400?text=Hello%20Green%20Miles%20Support,%20I%20need%20help."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50"
      >
        <Button className="flex items-center gap-2 bg-green-600 hover:bg-green-700" >
          <MessageCircle className="h-5 w-5" />
          Need support?
        </Button>
      </a>
    </RoleDashboardLayout>
  );
}
