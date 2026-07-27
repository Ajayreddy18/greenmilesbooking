import { useEffect, useState } from "react";
import { Heart, History, Route, Ticket } from "lucide-react";
import { Link } from "react-router-dom";
import RoleDashboardLayout from "../../layouts/RoleDashboardLayout";
import Card from "../../components/ui/Card";
import Skeleton from "../../components/ui/Skeleton";
import Button from "../../components/ui/Button";
import { useAppStore } from "../../store/useAppStore";
import { MessageCircle } from "lucide-react";
import { liveApi } from "../../services/liveApi";

const items = [
  { to: "/user/dashboard", label: "Overview", icon: Route },
  { to: "/search", label: "Search Rides", icon: Route },
  { to: "/dashboard", label: "Bookings", icon: Ticket },
  { to: "/courier", label: "Courier", icon: History },
];

export default function UserDashboardPage() {
  const user = useAppStore((s) => s.user);
  const [bookings, setBookings] = useState([]);
  const confirmedBookings = bookings.filter(
    (b) => b.status === "CONFIRMED"
  ).length;

  const cancelledBookings = bookings.filter(
    (b) => b.status === "CANCELLED"
  ).length;

  const routeCounts = {};

  bookings.forEach((b) => {
    const route = `${b.startCity} → ${b.endCity}`;

    routeCounts[route] = (routeCounts[route] || 0) + 1;
  });

  const favoriteRoutes = Object.entries(routeCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  useEffect(() => {
    const loadBookings = async () => {

      if (!user?.id) return;

      try {

        const data = await liveApi.getBookings(user.id);

        console.log("DASHBOARD BOOKINGS:", data);

        setBookings(data);

      } catch {

        setBookings([]);

      }
    };

    loadBookings();


  }, [user?.id]);

  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <RoleDashboardLayout title="User Dashboard" subtitle="Manage trips, favorites, and profile in one place." items={items}>
      {loading ? (
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-sm text-[#6B7280]">Total Bookings</p><p className="text-3xl font-bold text-gm-navy">{bookings.length}</p></Card>
          <Card className="transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-sm text-[#6B7280]">Active Trips</p><p className="text-3xl font-bold text-gm-green">{confirmedBookings}</p></Card>
          <Card className="transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-sm text-[#6B7280]">Cancelled Trips</p><p className="text-3xl font-bold text-gm-navy">{cancelledBookings}</p></Card>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy"><History className="h-4 w-4" /> Recent Bookings </h2>
          <div className="mt-4">
            <Link to="/dashboard">
              <Button variant="outline">
                View All Bookings
              </Button>
            </Link>
          </div>
          <div className="space-y-2 text-sm">
            {bookings.slice(0,5).map((b) => (
              <div 
                key={b.bookingId} 
                className="rounded-xl border border-[#E5E7EB] bg-white p-3"
              >
                <p className="font-semibold text-[#1F2937]">
                  {b.startCity} → {b.endCity}
                </p>
                <p className="text-[#6B7280]">
                  Booking # {b.bookingId} • Seat {b.seatNumber} • {" "} 
                  <span
                  className={
                    b.status === "CONFIRMED"
                    ? "text-green-600 font-semibold"
                    : "text-red-600 font-semibold"
                  }
                >
                  {b.status}
                </span>
                </p>
              </div>
            ))}
            {!bookings.length && <p className="text-[#6B7280]">No bookings yet.</p>}
          </div>
        </Card>
        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy"><Heart className="h-4 w-4" /> Favorite Routes </h2>
          <div className="space-y-2 text-sm">
            {favoriteRoutes.map(([route, count]) => (
            <div
              key={route}
              className="rounded-xl border border-[#E5E7EB] bg-white p-3 flex justify-between"
            >
              <span>{route}</span>

              <span className="text-sm text-gm-green font-semibold">
                {count} trip{count > 1 ? "s" : ""}
              </span>
            </div>
          ))}

  {favoriteRoutes.length === 0 && (
    <p className="text-[#6B7280]">
      No favorite routes yet.
    </p>
  )}
</div>
          <div className="mt-4 flex gap-2">
            <Link to="/search"><Button>Find New Ride</Button></Link>
            <Link to="/dashboard"><Button variant="outline">Open Tickets</Button></Link>
          </div>
        </Card>
      </div>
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
