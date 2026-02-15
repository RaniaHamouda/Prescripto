import React from "react";
import { assets } from "../assets/assets";

const Contact = () => {
  return (
    <div>
      <div>
        <div className="text-center text-2xl pt-10  text-gray-500 ">
          <p>
            CONTACT <span className="text-gray-700 font-semibold"> US</span>
          </p>
        </div>
        <div className=" my-10 flex flex-col md:flex-row gap-10 justify-center mb-20 text-sm">
          <img
            className="w-full md:max-w-[360px] "
            src={assets.contact_image}
            alt="img"
          />

          <div className="flex flex-col gap-6 justify-center items-start">
            <p className="font-semibold text-lg text-gray-700">Our OFFICE</p>
            <p className="text-gray-500">
              54709 Willms Station <br />
              Suite 350, Washington, USA
            </p>
            <p className="text-gray-500">
              Tel: (415) 555‑0132 <br />
              Email: greatstackdev@gmail.com{" "}
            </p>
            <p className="text-gray-600 font-semibold text-lg">
              Careers at PRESCRIPTO
            </p>
            <p className="text-gray-500">
              Learn more about our teams and job openings.
            </p>
            <button className="bg-primary text-white py-2 px-4 rounded-md  hover:bg-blue-300  transition-all duration-500 ">
              Explore Jobs
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
