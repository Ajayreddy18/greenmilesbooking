import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/layout/Layout";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import Select from "../components/ui/Select";
import { useAppStore } from "../store/useAppStore";
import { liveApi } from "../services/liveApi";
import Loader from "../components/ui/Loader";
import { estimateDistanceKm, isServiceableCity, normalizeCityName, SERVICEABLE_CITIES } from "../utils/geo";

export default function CourierPage() {
  const nav = useNavigate();
  const user = useAppStore((s) => s.user);
  const addCourierOrder = useAppStore((s) => s.addCourierOrder);
  const notify = useAppStore((s) => s.notify);

  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [weight, setWeight] = useState(1);
  const [packageCategory, setPackageCategory] = useState("PARCEL");
  const [pickupSlotLabel, setPickupSlotLabel] = useState("Today · Anytime");
  const [recipient, setRecipient] = useState({ name: "", phone: "" });
  const [contentsNote, setContentsNote] = useState("");
  const [contact, setContact] = useState({ phone: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [previousOrders, setPreviousOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 5;

  const mapServerFieldErrors = (err) => {
    const data = err?.response?.data?.data;
    const fields = data?.fields && typeof data.fields === "object" ? data.fields : (typeof data === "object" ? data : {});
    const mapped = {};
    if (fields.pickup) mapped.pickup = fields.pickup;
    if (fields.drop) mapped.drop = fields.drop;
    if (fields.weight) mapped.weight = fields.weight;
    if (fields.contactPhone) mapped.phone = fields.contactPhone;
    if (fields.contactEmail) mapped.email = fields.contactEmail;
    if (fields.recipientPhone) mapped.recipientPhone = fields.recipientPhone;
    return mapped;
  };

  const distanceKm = useMemo(() => {
    const geoDistance = estimateDistanceKm(pickup, drop);
    if (geoDistance) return geoDistance;
    const base = Math.abs((pickup || "").length - (drop || "").length) + 6;
    return Math.min(80, Math.max(3, base * 1.7));
  }, [pickup, drop]);

  const estimatePrice = 1;

  useEffect(() => {
    const loadOrders = async() => {
      if (!user.id) return;

      try{
        setOrdersLoading(true);

        const orders = await liveApi.getUserCourierOrders(user.id);

        setPreviousOrders(orders || []);
      } catch (err) {
        console.error("Failed to load courier history", err);
      } finally{
        setOrdersLoading(false);
      }
    };
    loadOrders();
  }, [user?.id]);

  /*const estimatePrice = useMemo(() => {
    const basePrice = 99;
    const w = Number(weight || 1);
    return Math.round(basePrice + w * 38 + distanceKm * 18);
  }, [weight, distanceKm]);*/

  const validate = () => {
    const next = {};
    if (!pickup.trim()) next.pickup = "Pickup is required";
    if (!drop.trim()) next.drop = "Drop is required";
    if (pickup.trim() && !isServiceableCity(pickup)) next.pickup = "Pickup city is not serviceable yet";
    if (drop.trim() && !isServiceableCity(drop)) next.drop = "Drop city is not serviceable yet";
    if (
      pickup.trim() &&
      drop.trim() &&
      normalizeCityName(pickup).toLowerCase() === normalizeCityName(drop).toLowerCase()
    ) {
      next.drop = "Pickup and drop cannot be the same city";
    }
    const w = Number(weight);
    if (!w || w < 1 || w > 5) next.weight = "Weight must be between 1 and 5 kg";
    if (!/^\d{10}$/.test(contact.phone)) next.phone = "Enter 10-digit phone";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) next.email = "Enter valid email";
    if (recipient.phone && !/^\d{10}$/.test(recipient.phone)) next.recipientPhone = "Recipient phone must be 10 digits";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const indexOfLastOrder = currentPage * ordersPerPage
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;

  const currentOrders = previousOrders.slice(
    indexOfFirstOrder,
    indexOfLastOrder
  );

  const totalPages = Math.ceil(
    previousOrders.length / ordersPerPage
  );

  const onBook = async () => {
    if (pickup === drop){
      notify("Pickup and drop locations cannot be the same", "warning");
      return;
    }
    if (!validate()) {
      notify("Please fix courier form errors", "warning");
      return;
    }
    if (!user?.id || user.role !== "user") {
      notify("Please log in as an end user to book courier", "warning");
      return;
    }
    setLoading(true);
    try {
      const order = await liveApi.createCourierOrder({
        userId: user.id,
        pickup: normalizeCityName(pickup),
        drop: normalizeCityName(drop),
        weight: Number(weight),
        distanceKm,
        contactPhone: contact.phone,
        contactEmail: contact.email,
        price: estimatePrice,
        packageCategory,
        recipientName: recipient.name,
        recipientPhone: recipient.phone,
        contentsNote,
        pickupSlotLabel,
      });
      addCourierOrder(order);
      notify("Courier booked successfully", "success");
      nav("/courier/confirmation");
    } catch (e) {
      const serverErrors = mapServerFieldErrors(e);
      if (Object.keys(serverErrors).length) {
        setErrors((prev) => ({ ...prev, ...serverErrors }));
      }
      notify(e?.response?.data?.message || "Courier booking failed", "alert");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Card className="max-w-2xl space-y-4">
        <h1 className="text-2xl font-semibold">Courier</h1>
        <p className="text-sm text-[#6B7280]">
          Door-to-door courier with AWB ticketing, partner assignment, and live tracking.
        </p>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <Select
              label="Pickup"
              value={pickup}
              onChange={(e) => {
                setPickup(e.target.value);
                setErrors((prev) => ({ ...prev, pickup: undefined }));
              }}
            >
              <option value="">Select pickup city</option>
              <option value="Mancherial">Mancherial</option>
              <option value="Hyderabad">Hyderabad</option>
            </Select>
              
            
            {errors.pickup && (<p className="mt-1 text-xs text-red-600">{errors.pickup}</p>)}
          </div>

          <div>
            <Select
              label="Drop"
              value={drop}
              onChange={(e) => {
                setDrop(e.target.value);
                setErrors((prev) => ({ ...prev, drop: undefined }));
              }}
            >
              <option value="">Select drop city</option>
              <option value="Mancherial">Mancherial</option>
              <option value="Hyderabad">Hyderabad</option>
            </Select>
              
            {errors.drop && (<p className="mt-1 text-xs text-red-600">{errors.drop}</p>)}
          </div>

          <div className="md:col-span-2">
            <Input
              label="Weight (kg)"
              type="number"
              min={1}
              max={5}
              value={weight}
              onChange={(e) => {
                const value = Number(e.target.value);

                if(value<=5 || e.target.value ===""){
                setWeight(e.target.value);
                setErrors((prev) => ({ ...prev, weight: undefined }));
                }
              }}
              className={errors.weight ? "border-red-400" : ""}
              placeholder="Maximum 5 kg"
            />
            {errors.weight && <p className="mt-1 text-xs text-red-600">{errors.weight}</p>}
          </div>
          <div>
            <Select label="Package category" value={packageCategory} onChange={(e) => setPackageCategory(e.target.value)}>
              <option value="DOCUMENT">Document</option>
              <option value="PARCEL">Parcel</option>
              <option value="MEDICAL">Medical</option>
              <option value="FOOD">Food</option>
              <option value="ELECTRONICS">Electronics</option>
              <option value="OTHER">Other</option>
            </Select>
          </div>
          <div>
            <Select label="Pickup slot" value={pickupSlotLabel} onChange={(e) => setPickupSlotLabel(e.target.value)}>
              <option value="Today · Anytime">Today · Anytime</option>
              <option value="Today · 10am-2pm">Today · 10am-2pm</option>
              <option value="Today · 2pm-6pm">Today · 2pm-6pm</option>
              <option value="Tomorrow · Morning">Tomorrow · Morning</option>
              <option value="Tomorrow · Evening">Tomorrow · Evening</option>
            </Select>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-gm-soft p-3">
          <p className="text-sm font-semibold text-gm-green">Price Estimate</p>
          <p className="text-xs text-[#1F2937]">
            Distance: {distanceKm.toFixed(1)} km
          </p>
          <p className="mt-1 text-lg font-bold text-gm-green">Rs. {estimatePrice}</p>
        </div>
        

        <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-3">
          <p className="text-sm font-semibold text-gm-green">Contact</p>
          <Input
            label="Phone Number"
            value={contact.phone}
            onChange={(e) => {
              setContact((p) => ({ ...p, phone: e.target.value }));
              setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            className={errors.phone ? "border-red-400" : ""}
            placeholder="10-digit mobile"
          />
          {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}

          <Input
            label="Email"
            type="email"
            value={contact.email}
            onChange={(e) => {
              setContact((p) => ({ ...p, email: e.target.value }));
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            className={errors.email ? "border-red-400" : ""}
            placeholder="name@example.com"
          />
          {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
        </div>

        <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-white p-3">
          <p className="text-sm font-semibold text-gm-green">Recipient (optional)</p>
          <div className="grid gap-3 md:grid-cols-2">
            <Input
              label="Recipient Name"
              value={recipient.name}
              onChange={(e) => setRecipient((p) => ({ ...p, name: e.target.value }))}
              placeholder="Who receives at destination"
            />
            <div>
              <Input
                label="Recipient Phone"
                value={recipient.phone}
                onChange={(e) => {
                  setRecipient((p) => ({ ...p, phone: e.target.value }));
                  setErrors((prev) => ({ ...prev, recipientPhone: undefined }));
                }}
                className={errors.recipientPhone ? "border-red-400" : ""}
                placeholder="10-digit mobile"
              />
              {errors.recipientPhone && <p className="mt-1 text-xs text-red-600">{errors.recipientPhone}</p>}
            </div>
          </div>
          <label className="flex flex-col gap-1 text-sm text-gm-navy">
            <span>Package note</span>
            <textarea
              className="min-h-[70px] rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 outline-none focus:border-gm-green focus:ring-2 focus:ring-gm-ring"
              value={contentsNote}
              onChange={(e) => setContentsNote(e.target.value)}
              maxLength={500}
              placeholder="Fragile / gate pass / delivery note"
            />
          </label>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={onBook} disabled={loading}>
            {loading ? "Booking..." : "Book Courier"}
          </Button>
          {loading && <Loader />}
        </div>

        <Card className="mt-6">
          <h2 className="mb-4 text-xl font-semibold">
            Previous Courier Orders
          </h2>

          {ordersLoading ? (
            <p>Loading orders...</p>
          ) : previousOrders.length === 0 ? (
            <p className="text-gray-500">
              No courier orders found.
            </p>
          ) : (
            <div className="space-y-3">
              {currentOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-lg border p-4"
                >
                  <div className="flex justify-between">
                    <div>
                    <p className="font-semibold">
                      {order.pickup} → {order.drop}
                    </p>

                    <p className="text-sm text-gray-500">
                      AWB: {order.awbNumber}
                    </p>

                    <p className="text-sm text-gray-500">
                      Weight: {order.weight} kg
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold">
                      ₹{order.price}
                    </p>

                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs">
                      {order.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-4">

            <Button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              Previous
            </Button>

            <span className="text-sm">
              Page {currentPage} of {totalPages}
            </span>

            <Button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Next
            </Button>

        </div>
      )}
      </Card>
      </Card>
    </Layout>
  );
}