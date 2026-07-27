import { Activity, BadgeIndianRupee, Car, CircleUserRound, ReceiptText, ShieldCheck, Users } from "lucide-react";
import { Link } from "react-router-dom";
import RoleDashboardLayout from "../../layouts/RoleDashboardLayout";
import Card from "../../components/ui/Card";
import PaginatedTable from "../../components/dashboard/PaginatedTable";
import Badge from "../../components/ui/Badge";
import Select from "../../components/ui/Select";

import { useEffect, useState } from "react";
import { liveApi } from "../../services/liveApi";

const items = [
  { to: "/admin", label: "Overview", icon: Activity },
  { to: "/admin/operations", label: "Approvals", icon: ShieldCheck },
  { to: "/admin/couriers", label: "Couriers", icon: ReceiptText},
];

export default function AdminDashboardPage() {
  
  const [stats, setStats] = useState(null);
  const [usersRows, setUsersRows] = useState([]);
  const [driverRows, setDriverRows] = useState([]);
  const [bookingRows, setBookingRows] = useState([]);
  const [rideRows, setRideRows] = useState([]);
  const [auditPage, setAuditPage] = useState(0);
  const [auditEntity, setAuditEntity] = useState("");
  const [auditLogs, setAuditLogs] = useState({ items: [], page: 0, totalPages: 1, totalItems: 0 });
  const [refundsRows, setRefundsRows] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashboardData, usersData, driversData,rideAssignments,refundsData, bookingsData] = await Promise.all([
          liveApi.getAdminDashboard(),
          liveApi.getAdminUsers(),
          liveApi.getAdminDrivers(),
          liveApi.getAdminRideAssignments(),
          liveApi.getAdminRefunds(),
          liveApi.getAdminBookings()
        ]);

        console.log("admin bookings...", bookingsData);

        setStats(dashboardData);

        setUsersRows(
          usersData.map((u) => ({
            name: u.fullName,
            email: u.email,
            status: u.accountStatus,
          }))
        );

        setDriverRows(
          driversData.map((d) => ({
            name: d.fullName,
            vehicle: d.vehicleNumber || "-",
            status: d.status,
          }))
        );
      

        setRideRows(
          rideAssignments.map((r) => ({
            route: `${r.startCity} → ${r.endCity}`,
            driver: r.driverName,
            status: r.rideStatus,
            price: `₹${r.price}`
          }))
        );

        setRefundsRows(
          refundsData.map((r) => ({
            booking: r.bookingId,
            bookingId: r.bookingId,
            route: r.route,
            status: r.status,
            amount: `₹${r.refundAmount}`,
          }))
        );
        
        setBookingRows(
          bookingsData
          .sort((a,b) => new Date(b.bookingTime) - new Date(a.bookingTime)).map((b) => ({
          bookingId: b.bookingId,
          passengerId: b.userId,
          passengerPhone: b.passengerPhone,
          driverPhone: b.driverPhone,
          route: `${b.startCity} → ${b.endCity}`,
          seat: b.seatNumber,
          driver: b.driverName,
          vehicle: b.vehicleNumber,
          status: b.status,
          bookingTime: new Date(b.bookingTime).toLocaleString(),
          payment: b.paymentMethod,
          fare: `₹${b.price}`
        }))
      );

      } catch (err) {
        console.error(err);
        setStats(null);
        setUsersRows([]);
      }

    }

        
    load();
  }, []);

  useEffect(() => {
    const loadAuditLogs = async () => {
      try {
        const data = await liveApi.getAdminAuditLogs({
          page: auditPage,
          size: 5,
          entity: auditEntity || undefined,
        });
        setAuditLogs(data || { items: [], page: 0, totalPages: 1, totalItems: 0 });
      } catch {
        setAuditLogs({ items: [], page: 0, totalPages: 1, totalItems: 0 });
      }
    };
    loadAuditLogs();
  }, [auditPage, auditEntity]);

  

  const auditRows = (auditLogs.items || []).map((log) => ({
    when: log.createdAt ? new Date(log.createdAt).toLocaleString() : "-",
    entity: log.entity,
    actor: log.userId ?? "system",
    details: log.details,
  }));

  const statusCell = (value) => (
    <Badge type={String(value).toLowerCase().includes("active") || String(value).toLowerCase().includes("approved") ? "success" : String(value).toLowerCase().includes("pending") ? "warning" : "alert"}>
      {value}
    </Badge>
  );


  const bookingStatusCell = (value) => {
    const status = String(value).toUpperCase();

    return (
      <Badge
        type={
          status === "CONFIRMED"
            ? "success"
            : status === "CANCELLED"
            ? "alert"
            : status === "PENDING"
            ? "warning"
            : "default"
        }
      >
        {value}
      </Badge>
    );
  };

  const approveRefund = async (bookingId) => {

    try {

      await liveApi.approveRefund(bookingId);

      alert("Refund Approved");

      const refundsData = await liveApi.getAdminRefunds();

      setRefundsRows(
        refundsData.map((r) => ({
          booking: r.bookingId,
          bookingId: r.bookingId,
          route: r.route,
          status:r.status,
          amount: `₹${r.refundAmount}`,
        }))
      );

    } catch (err) {

      console.error(err);

      alert("Failed to approve refund");

    }

  };

  return (
    <RoleDashboardLayout title="Admin Dashboard" subtitle="Monitor users, drivers, routes, and finance panels." items={items}>
      <div className="grid gap-4 md:grid-cols-5">
        <Card><p className="text-xs text-[#6B7280]">Total users</p><p className="text-2xl font-bold text-gm-navy">{stats?.totalUsers ?? usersRows.length}</p></Card>
        <Card><p className="text-xs text-[#6B7280]">Drivers</p><p className="text-2xl font-bold text-gm-navy">{stats?.totalDrivers ?? 0}</p></Card>
        <Card><p className="text-xs text-[#6B7280]">Rides</p><p className="text-2xl font-bold text-gm-green">{stats?.totalRides ?? 0}</p></Card>
        <Card><p className="text-xs text-[#6B7280]">Bookings</p><p className="text-2xl font-bold text-gm-navy">{stats?.totalBookings ?? 0}</p></Card>
        <Card><p className="text-xs text-[#6B7280]">Revenue </p><p className="text-2xl font-bold text-gm-green">Rs. {stats?.totalPaymentAmount?.toLocaleString() || 0}</p></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">

        <Card>
          <h2 className="mb-3 text-lg font-semibold text-gm-navy">
            Pending Driver Applications
          </h2>

          <p className="text-4xl font-bold text-orange-500">
            {stats?.pendingDriverApplications ?? 0}
          </p>

          <p className="mt-2 text-sm text-[#6B7280]">
            Waiting for admin approval
          </p>
        </Card>

        <Card>
          <h2 className="mb-3 text-lg font-semibold text-gm-navy">
            Pending Ride Applications
          </h2>

          <p className="text-4xl font-bold text-orange-500">
            {stats?.pendingRideApplications ?? 0}
          </p>

          <p className="mt-2 text-sm text-[#6B7280]">
            Waiting for admin review
          </p>
        </Card>

        <Card>
          <h2 className="mb-3 text-lg font-semibold text-gm-navy">
            Quick Actions
          </h2>

          <div className="flex flex-col gap-2">

            <Link
              to="/admin/operations"
              className="rounded-lg bg-gm-green px-4 py-2 text-center text-white"
            >
              Review Applications
            </Link>

            <Link
              to="/admin/couriers"
              className="rounded-lg border border-[#E5E7EB] px-4 py-2 text-center"
            >
             Courier Center
            </Link>

          </div>
        </Card>

      </div>

      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy"><Users className="h-4 w-4" /> Users Table</h2>
        <PaginatedTable
          columns={[
            { key: "name", label: "Name" },
            { key: "email", label: "Email" },
            { key: "status", label: "Status", render: statusCell },
          ]}
          rows={usersRows}
        />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy"><CircleUserRound className="h-4 w-4" /> Drivers Table</h2>
          <PaginatedTable
            columns={[
              { key: "name", label: "Name" },
              { key: "vehicle", label: "Vehicle" },
              { key: "status", label: "Status", render: statusCell },
            ]}
            rows={driverRows}
          />
        </Card>
        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy"><Car className="h-4 w-4" /> Rides Monitoring</h2>
          <PaginatedTable
            columns={[
              { key: "route", label: "Route" },
              { key: "driver", label: "Driver" },
              { key: "status", label: "Status", render: statusCell },
              { key: "price", label: "Fare" },
            ]}
            rows={rideRows}
          />
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy"><ReceiptText className="h-4 w-4" /> Refund Management</h2>
        <PaginatedTable
          columns={[
            { key: "booking", label: "Booking ID" },
            { key: "route", label: "Route" },
            { key: "status", label: "Status", render: statusCell },
            { key: "amount", label: "Refund Amount" },
            {
              key: "action",
              label: "Action",
              render: (_, row) => (
                row.status === "PENDING" ? (
                  <button
                    className="rounded bg-green-600 px-3 py-1 text-white"
                    onClick={() => approveRefund(row.bookingId)}
                  >
                    Approve
                  </button>
                ) : (
                  "-"
                )
              )
            }
          
          ]}
          rows={refundsRows}
        />
      </Card>

      <Card>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gm-navy">
          <Users className="h-4 w-4" />
          Passenger Bookings
        </h2>

        <PaginatedTable
          columns={[
            { key: "bookingId", label: "Booking ID" },
            { key: "passengerId", label: "Passenger ID" },
            {key: "passengerPhone", label: "Passenger Phone"},
            { key: "bookingTime", label: "Booked At" },
            { key: "driverPhone", label: "Driver Phone" },
            { key: "payment", label: "Payment Status" },
            { key: "route", label: "Route" },
            { key: "seat", label: "Seat" },
            { key: "driver", label: "Driver" },
            { key: "vehicle", label: "Vehicle" },
            { key: "status", label: "Status", render: bookingStatusCell },
            { key: "fare", label: "Fare" },
          ]}
          rows={bookingRows}
        />
      </Card>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gm-navy">
            <ShieldCheck className="h-4 w-4" />
            Security Audit Logs
          </h2>
          <div className="w-full sm:w-56">
            <Select
              label="Filter by entity"
              value={auditEntity}
              onChange={(e) => {
                setAuditEntity(e.target.value);
                setAuditPage(0);
              }}
            >
              <option value="">All</option>
              <option value="BOOKING">Booking</option>
              <option value="NOTIFICATION">Notification</option>
              <option value="DRIVER">Driver</option>
            </Select>
          </div>
        </div>
        <PaginatedTable
          columns={[
            { key: "when", label: "Time" },
            { key: "entity", label: "Entity", render: statusCell },
            { key: "actor", label: "Actor ID" },
            { key: "details", label: "Details" },
          ]}
          rows={auditRows}
          pageSize={5}
        />
        <div className="mt-3 flex items-center justify-between text-xs text-[#6B7280]">
          <p>
            Backend page {Number(auditLogs.page || 0) + 1} of {Math.max(1, auditLogs.totalPages || 1)} · {auditLogs.totalItems || 0} records
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded border border-[#E5E7EB] px-3 py-1 disabled:opacity-50"
              disabled={auditPage <= 0}
              onClick={() => setAuditPage((p) => Math.max(0, p - 1))}
            >
              Prev
            </button>
            <button
              type="button"
              className="rounded border border-[#E5E7EB] px-3 py-1 disabled:opacity-50"
              disabled={auditPage >= Math.max(0, (auditLogs.totalPages || 1) - 1)}
              onClick={() => setAuditPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </Card>
    </RoleDashboardLayout>
  );
}
