import { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useEffect } from "react";
// import { useNavigate } from "react-router-dom";

const MyAppointment = () => {
  const { backendUrl, token, getDoctorsData } = useContext(AppContext);
  const [appointments, setAppointments] = useState([]);
  const [iframeUrl, setIframeUrl] = useState(null);
  const [payingAppointmentId, setPayingAppointmentId] = useState(null);

  // const navigate = useNavigate();
  const months = [
    "",
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const slotDateFormat = (slotDate) => {
    const dateArray = slotDate.split("/");
    return (
      dateArray[0] + " " + months[Number(dateArray[1])] + " " + dateArray[2]
    );
  };
  const getUserAppointments = async () => {
    try {
      const { data } = await axios.get(backendUrl + `/api/user/appointments`, {
        headers: { token },
      });
      if (data.success) {
        console.log("APPOINTMENTS:", data.appointments);
        setAppointments(data.appointments.reverse());
        // console.log(data.appointments);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };
  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/cancel-appointment",
        { appointmentId },
        {
          headers: { token },
        },
      );
      if (data.success) {
        toast.success(data.message);
        getUserAppointments();
        getDoctorsData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  const appointmentPaymob = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + "/api/user/pay",
        { appointmentId },
        { headers: { token } },
      );

      if (data.success) {
        window.location.href = data.iframeUrl;
        toast.success(data.message);
        setIframeUrl(data.iframeUrl);
        // setPayingAppointmentId(appointmentId);
      }
      if (!data.success) {
        console.log(" PAYMENT FAILED:", data?.message);
      }
    } catch (error) {
      toast.error("Payment error");
    }
  };

  useEffect(() => {
    if (!payingAppointmentId) return;
    const interval = setInterval(async () => {
      try {
        const res = await axios.post(
          backendUrl +
            `/api/user/verify-payment?appointmentId=${payingAppointmentId}`,
          { headers: { token } },
        );

        if (res.data.success) {
          clearInterval(interval);
          setIframeUrl(null);
          // setPayingAppointmentId(null);
          getUserAppointments();
        }
      } catch (err) {
        console.log(err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [payingAppointmentId]);

  useEffect(() => {
    if (token) {
      getUserAppointments();
      // navigator("/my-appointment");
    }
  }, [token]);

  return (
    <div className="">
      <p className="pb-3 mt-12 font-medium text-zinc-700 border-b text-2xl">
        My Appointment
      </p>
      <div>
        {appointments.slice(0, 6).map((item, index) => (
          <div
            className="grid grid-cols-[1fr_2fr] gap-4 sm:flex sm:gap-6 py-2 border-b"
            key={index}
          >
            <div>
              <img
                className="w-36 bg-indigo-100"
                src={item.docData.image}
                alt="img"
              />
            </div>
            <div className="flex-1 text-sm text-zinc-600 ">
              <p className="text-neutral-800 font-semibold">
                {item.docData.name}
              </p>
              <p>{item.docData.speciality}</p>
              <p className="text-zinc-700 font-medium mt-1">Address:</p>
              <p className="text-xs">{item.docData.address.line1}</p>
              <p className="text-xs">{item.docData.address.line2}</p>
              <p className="text-xs mt-1">
                {" "}
                <span className="text-sm font-medium text-neutral-800">
                  Date & Time :
                </span>{" "}
                {slotDateFormat(item.slotDate)} | {item.slotTime}
              </p>
            </div>

            <div className="flex flex-col gap-2 justify-end">
              {/* Appointment Cancelled */}
              {item.cancelled && (
                <button className="text-sm text-red-600 text-center sm:min-w-48 py-2 border rounded-full cursor-not-allowed">
                  Appointment Cancelled
                </button>
              )}

              {/* Paid Appointment */}
              {!item.cancelled && item.payment && (
                <button
                  disabled
                  className="text-sm text-green-600 text-center sm:min-w-48 py-2 border border-green-500 rounded-full cursor-not-allowed bg-green-50"
                >
                  Paid ✔
                </button>
              )}

              {/* Not Paid Yet */}
              {!item.cancelled && !item.payment && (
                <>
                  <button
                    type="button"
                    onClick={() => appointmentPaymob(item._id)}
                    className="text-sm text-stone-800 text-center sm:min-w-48 py-2 border rounded-full hover:bg-green-500 hover:text-white transition-all duration-500"
                  >
                    Confirm
                  </button>

                  <button
                    type="button"
                    onClick={() => cancelAppointment(item._id)}
                    className="text-sm text-stone-800 text-center sm:min-w-48 py-2 border rounded-full hover:bg-red-500 hover:text-white transition-all duration-500"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
        {iframeUrl && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "#fff",
              zIndex: 9999,
            }}
          >
            <iframe
              src={iframeUrl}
              width="100%"
              height="100%"
              style={{ border: "none" }}
              title="Paymob Payment"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MyAppointment;
