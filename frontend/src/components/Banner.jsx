import React from "react";
import { assets } from "../assets/assets";
import { useNavigate } from "react-router-dom";

const Banner = () => {
  const navigate = useNavigate();
  return (
    <div className="flex bg-primary rounded-lg px-6 sm:px-10 md:px-14 lg:px-12 my-10 mt-20">
      <div className="flex-1 py-8 sm:py-8 md:py-10 lg:py-24 lg:pl-10">
        {/* ------------Left Side------------ */}
        <div className="text-white text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold">
          <p className="">Book Appointment </p>
          <p className="mt-4">With 100+ Trusted Doctors</p>
        </div>
        <button
          onClick={() => {
            navigate(`/login`);
            scrollTo(0, 0);
          }}
          className="rounded-full bg-white px-12 py-3 mt-10 text-gray-600 text-sm font-semibold hover:scale-105 transition-all duration-500 sm:text-base "
        >
          Create account
        </button>
      </div>
      {/* ------------Right Side------------ */}

      <div className="hidden md:block md:w-1/2 lg-w[370px] relative">
        <img
          className="w-full absolute bottom-0 right-0 max-w-md "
          src={assets.appointment_img}
          alt="img"
        />
      </div>
    </div>
  );
};

export default Banner;
