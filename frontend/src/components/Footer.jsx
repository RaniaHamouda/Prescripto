import React from "react";
import { assets } from "../assets/assets";

const Footer = () => {
  return (
    <div className="md:mx-10 ">
      <div className="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-40 text-sm">
        {/* ------------left section------------ */}
        <div className="  ">
          <img className=" mb-5 w-40" src={assets.logo} alt="logo" />
          <p className="w-full md:2/3 text-gray-600 leanding-6 p-1">
            {" "}
            Lorem Ipsum is simply dummy text of the printing and typesetting
            industry. Lorem Ipsum has been the industry's standard dummy text
            ever since the 1500s, when an unknown printer took a galley of type
            and scrambled it to make a type specimen book
          </p>
        </div>

        {/* -------------------center section------------------- */}
        <div>
          <p className="text-xl font-medium mb-5  ">COMPANY</p>
          <ul className="flex flex-col gap-2 text-gray-600">
            <li>Home</li>
            <li>About us</li>
            <li>Contact us</li>
            <li>Privacy policy</li>
          </ul>
        </div>
        {/* -------------------right section------------------- */}
        <div>
          <p className="text-xl font-medium mb-5  "> GET IN TOUCH</p>
          <ul className="flex flex-col gap-2 text-gray-600">
            <li>+1-212-456-7890</li>
            <li>greatstackdev@gmail.com</li>
          </ul>
        </div>
      </div>
      <div>
        <hr className="border-gray-400 shadow-lg " />
        <p className="text-gray-600 text-center font-semibold text-sm py-5 ">
          Copyright © 2025 GreatStack - All Right Reserved.
        </p>
      </div>
    </div>
  );
};

export default Footer;
