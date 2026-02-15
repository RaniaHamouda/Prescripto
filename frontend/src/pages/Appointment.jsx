"use client";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import { useContext } from "react";
import { assets } from "../assets/assets";
import RelatedDoctors from "../components/RelatedDoctors";
import { toast } from "react-toastify";
import axios from "axios";

const Appointment = () => {
  const { docId } = useParams();
  const { doctors, currencySymbol, token, backendUrl, getDoctorsData } =
    useContext(AppContext);
  const dayOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const navegate = useNavigate();

  const [docInfo, setDocInfo] = useState(null);
  const [docSlots, setDocSlots] = useState([]);
  const [slotsindex, setSlotsIndex] = useState(0);
  const [slotTime, setSlotTime] = useState("");
  const fitchDocInfo = async () => {
    const doctor = doctors.find((doc) => doc._id === docId);
    setDocInfo(doctor);
  };

  const getAvilableslots = async () => {
    // نحذف أي بيانات قديمة
    setDocSlots([]);
    let today = new Date();

    let allSlots = []; // مصفوفة رئيسية هنخزن فيها كل الأيام

    for (let i = 0; i < 7; i++) {
      let currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i);

      let endTime = new Date(today);
      endTime.setDate(today.getDate() + i);
      endTime.setHours(21, 0, 0, 0);

      if (today.getDay() === currentDate.getDay()) {
        currentDate.setHours(
          currentDate.getHours() > 10 ? currentDate.getHours() + 1 : 10
        );
        currentDate.setMinutes(currentDate.getMinutes() > 30 ? 30 : 0);
      } else {
        currentDate.setHours(10);
        currentDate.setMinutes(0);
      }

      let timeSlots = [];
      while (currentDate < endTime) {
        let formattedTime = currentDate.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        timeSlots.push({
          datetime: new Date(currentDate),
          time: formattedTime,
        });

        currentDate.setMinutes(currentDate.getMinutes() + 30);
      }

      // بدل ما نحطها في setDocSlots كل مرة، نخزنها مؤقتاً
      allSlots.push(timeSlots);
    }

    // بعد نهاية اللوب نحط كل الأيام مرة واحدة
    setDocSlots(allSlots);
    // console.log("✅ docSlots ready:", allSlots);
  };

  const bookAppointment = async () => {
    if (!token) {
      toast.warn("Please login");
      return navegate("/login");
    }
    try {
      const date = docSlots[slotsindex][0].datetime;

      let day = date.getDate();
      let month = date.getMonth() + 1;
      let year = date.getFullYear();

      const slotDate = day + "/" + month + "/" + year;

      const { data } = await axios.post(
        backendUrl + "/api/user/book-appointment",
        { docId, slotDate, slotTime },
        { headers: { token } }
      );

      if (data.success) {
        toast.success(data.message);
        console.log("error", data);
        getDoctorsData();
        navegate("/my-appointment");
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fitchDocInfo();
  }, [doctors, docId]);

  useEffect(() => {
    getAvilableslots();
  }, [docInfo]);

  useEffect(() => {
    console.log(docSlots);
  }, [docSlots]);

  // console.log("docInfo", docInfo);

  return (
    docInfo && (
      <div className="flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-6  ">
        {/* -------------------Doctor details--------------------------- */}
        <div>
          <div className="flex flex-col sm:flex-row gap-2 items-center ">
            <div>
              <img
                className="bg-primary w-full sm:max-w-72 rounded-lg"
                src={docInfo.image}
                alt="Doctor"
              />
            </div>
            <div className="flex-1 border border-gray-600 bg-blue-50 rounded-lg p-8 py-7  mx-2 sm:mx-0 mt-[-80px] sm:mt-0 ">
              {/* doctor information : name, degree, experience*/}
              <p className=" flex items-center gap-2  text-lg font-medium text-gray-900">
                {docInfo.name}
                <img className="w-5" src={assets.verified_icon} alt="" />{" "}
              </p>

              <div className="flex items-center gap-2 text-sm mt-1 ">
                {" "}
                <p>
                  {docInfo.degree} - {docInfo.speciality}
                </p>
                <button className="py-0.5 px-2 border text-xs text-gray-600 border-gray-600 rounded-full">
                  {docInfo.experience}
                </button>
              </div>
              {/* ---------------doctor About---------------------------- */}
              <div>
                <p className="flex items-center gap-4 text-sm font-medium text-gray-900 mt-3">
                  About <img src={assets.info_icon} alt=" img" />
                </p>
                <p className="text-sm text-gray-500 max-w-[700px] mt-2 p-2">
                  {docInfo.about}
                </p>
              </div>
              <p className="mt-5 text-l text-gray-700 font-medium">
                Appoinment Fee :
                <span className="font-semibold text-green-900">
                  {currencySymbol} {docInfo.fees}
                </span>
              </p>
            </div>
          </div>{" "}
          {/* ---------------- Booking Slots Section ---------------- */}
          <div className="sm:ml-80 sm:pl-6 flex-col sm:flex-row font-medium text-gray-700 w-full max-w-[800px] mt-8">
            <p className="text-lg font-semibold ">Booking Slots</p>

            {/* ✅ الأيام */}
            <div className="flex flex-col sm:flex-row gap-2 items-center w-full overflow-x-auto p-2 ">
              {docSlots.length > 0 &&
                docSlots.map((daySlots, index) => {
                  const dateObj = daySlots[0]?.datetime;
                  const dayName = dateObj
                    ? dayOfWeek[dateObj.getDay()].toUpperCase()
                    : "";
                  const dateNum = dateObj ? dateObj.getDate() : "";

                  return (
                    <div
                      key={index}
                      onClick={() => setSlotsIndex(index)}
                      className={`flex flex-col sm:flex-row items-center justify-center mt-5 mb-3 min-w-16 h-20 px-3 rounded-full border text-sm transition-all duration-300 cursor-pointer select-none ${
                        slotsindex === index
                          ? "bg-primary text-white border-primary scale-105"
                          : "border-gray-300 text-gray-700 "
                      }`}
                    >
                      <p className="font-semibold">{dayName}</p>
                      <p className="text-xs">{dateNum}</p>
                    </div>
                  );
                })}
            </div>

            {/* days slots */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full overflow-x-auto mt-6 pb-2">
              {docSlots.length > 0 &&
                docSlots[slotsindex] &&
                docSlots[slotsindex].map((item, index) => (
                  <p
                    key={index}
                    onClick={() => setSlotTime(item.time)}
                    className={`text-sm flex flex-col sm:flex-row py-3 px-6 p-2 font-light  flex-shrink-0  rounded-full cursor-pointer border border-gray-300 transition-all duration-300 whitespace-nowrap ${
                      item.time === slotTime
                        ? "bg-primary text-white border-primary scale-105"
                        : "text-gray-700 "
                    } `}
                  >
                    {item.time.toLowerCase()}
                  </p>
                ))}
            </div>
            <button
              onClick={bookAppointment}
              className=" sm:text-base  bg-primary text-white text-sm font-ligh px-14 py-3 rounded-full my-6"
            >
              Book On Appointment
            </button>
            {/*--------------------------- Listed Doctors------------------ */}
          </div>
          <RelatedDoctors docId={docId} speciality={docInfo.speciality} />
        </div>
      </div>
    )
  );
};

export default Appointment;
