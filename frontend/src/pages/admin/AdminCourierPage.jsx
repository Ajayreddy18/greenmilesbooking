import { useEffect, useState } from "react";
import { Activity, ShieldCheck, ReceiptText } from "lucide-react";
import RoleDashboardLayout from "../../layouts/RoleDashboardLayout";
import Card from "../../components/ui/Card";
import PaginatedTable from "../../components/dashboard/PaginatedTable";
import Badge from "../../components/ui/Badge";
import { liveApi } from "../../services/liveApi";
import { Link } from "react-router-dom"; 


const items = [
  { to: "/admin", label: "Overview", icon: Activity },
  { to: "/admin/operations", label: "Approvals", icon: ShieldCheck },
  { to: "/admin/couriers", label: "Couriers", icon: ReceiptText },
];

export default function AdminCourierPage() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [driverId, setDriverId] = useState("");
  useEffect(() => {
    const load = async () => {
      try {
        const data = await liveApi.getCourierOrders();
        setOrders(data || []);
      } catch (err) {
        console.error(err);
      }
    };

    load();
  }, []);

  const rows = orders.map((o) => ({
    awb: o.awbNumber,
    route: `${o.pickup} → ${o.drop}`,
    amount: `Rs. ${o.price}`,
    payment: o.paymentStatus || "UNKNOWN",
    status: o.status,
    raw:o,
  }));

  const statusCell = (value) => (
    <Badge
      type={
        String(value).toLowerCase().includes("paid")
          ? "success"
          : String(value).toLowerCase().includes("pending")
          ? "warning"
          : "info"
      }
    >
      {value}
    </Badge>
  );

  return (
    <RoleDashboardLayout
      title="Courier Management"
      subtitle="Manage all courier orders."
      items={items}
    >
      <Card>
        <h2 className="mb-4 text-xl font-semibold">
          Courier Orders
        </h2>

        <PaginatedTable
          columns={[
            { key: "awb", label: "AWB" },
            { key: "route", label: "Route" },
            { key: "amount", label: "Amount" },
            { key: "payment", label: "Payment", render: statusCell },
            { key: "status", label: "Status", render: statusCell },
            { key: "action", label: "Action", render: (_, row) => (<button className="rounder bg-blue-600 px-3 py-1 text-white" onClick={() => setSelectedOrder(row.raw)}> View </button>),}
          ]}
          rows={rows}
          />
          {selectedOrder && (
            <Card className="mt-4">
                <h2 className="mb-4 text-lg font-semibold">
                    Courier Details
                </h2>
                <div className="grid gap-3 md:grid-cols-2">
                    <p><strong>AWB:</strong>{selectedOrder.awbNumber}</p>
                    <p><strong>user ID:</strong>{selectedOrder.userId}</p>
                    <p><strong>Pickup:</strong>{selectedOrder.pickup}</p>
                    <p><strong>Drop:</strong> {selectedOrder.drop}</p>

                    <p><strong>Weight:</strong> {selectedOrder.weight} kg</p>

                    <p><strong>Amount:</strong> Rs. {selectedOrder.price}</p>

                    <p><strong>Payment:</strong> {selectedOrder.paymentStatus}</p>

                    <p><strong>Status:</strong> {selectedOrder.status}</p>

                    <p><strong>Recipient:</strong> {selectedOrder.recipientName}</p>

                    <p><strong>Phone:</strong> {selectedOrder.recipientPhone}</p>

                    <p><strong>Driver ID:</strong> {selectedOrder.driverId || "Not Assigned"}</p>

                    {selectedOrder.paymentStatus==="PAID" && 
                     selectedOrder.status === "pickup_pending" &&(
                      
                      <div className="mt-4 flex gap-2">
                        <input 
                        type="number" 
                        value={driverId} 
                        onChange={(e) => setDriverId(e.target.value)}
                        placeholder="Driver ID" 
                        className="rounded border px-3 py-2"
                        />
                        <button 
                          className="rounded bg-green-600 px-3 py-2 text-white" 
                          onClick={async() =>{
                            try{
                              const updated = await liveApi.assignCourierOrder(
                                selectedOrder.id,
                                Number(driverId)

                              );

                              setSelectedOrder(updated);

                              setOrders((prev) =>
                                prev.map((o)=>
                                  o.id === updated.id ? updated : o
                                )
                              );


                              alert("Driver assigned successfully");
                            } catch(err) {
                              console.error(err);
                              alert ("Failed to assign driver");
                            }
                            }}
                        > 
                        Assign Driver
                        </button>
                      </div>
                     )}
                    <p><strong>Booked:</strong> {selectedOrder.bookedAt}</p>

                    <p><strong>Contents:</strong> {selectedOrder.contentsNote}</p>

                    {selectedOrder.cancelReason &&(
                        <p><strong>Cancel Reason:</strong>{" "}{selectedOrder.cancelReason}</p>
                    )}

                </div>
            </Card>
          )}
        
      </Card>
    </RoleDashboardLayout>
  );
}