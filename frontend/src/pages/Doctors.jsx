import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const Doctors = () => {
  const { speciality } = useParams();
  const [filterDoc, setFiletrDoc] = useState([]);
  const [showFilter, setShowFilter] = useState(false);
  const { doctors } = useContext(AppContext);
  const navigate = useNavigate();

  // console.log(useParams());
  const applyFilter = () => {
    if (speciality) {
      setFiletrDoc(doctors.filter((doc) => doc.speciality === speciality));
    } else {
      setFiletrDoc(doctors);
    }
  };
  useEffect(() => {
    applyFilter();
  }, [doctors, speciality]);

  return (
    <div className="p-6">
      <p className="text-gray-600 text-xl sm:text-lg ">
        Browse through the doctors specialist.
      </p>
      <div className="flex flex-col sm:flex-row items-start gap-5 mt-5">
        <button
          className={`py-1 px-3 border rounded text-sm transition-all sm:hidden ${
            showFilter ? "bg-primary text-white" : ""
          }`}
          onClick={() => setShowFilter((prev) => !prev)}
        >
          Filters
        </button>
        <div
          className={`flex flex-col gap-2 text-gray-600 text-center w-full sm:w-auto ${
            showFilter ? "flex" : "hidden sm:flex "
          }`}
        >
          <p
            onClick={() =>
              speciality === "General physician"
                ? navigate(`/doctors`)
                : navigate(`/doctors/General physician`)
            }
            className={`w-full sm:w-48 md:w-56 lg:w-64 pl-3 py-2 border border-gray-300 transition-all rounded-md cursor-pointer ${
              speciality === "General physician" ? "bg-primary text-white" : ""
            }`}
          >
            General physician
          </p>

          <p
            onClick={() =>
              speciality === "Gynecologist"
                ? navigate(`/doctors`)
                : navigate(`/doctors/Gynecologist`)
            }
            className={`w-full sm:w-48 md:w-56 lg:w-64 pl-3 py-2 border border-gray-300 transition-all rounded-md cursor-pointer ${
              speciality === "Gynecologist" ? "bg-primary text-white" : ""
            }`}
          >
            Gynecologist
          </p>

          <p
            onClick={() =>
              speciality === "Dermatologist"
                ? navigate(`/doctors`)
                : navigate(`/doctors/Dermatologist`)
            }
            className={`w-full sm:w-48 md:w-56 lg:w-64 pl-3 py-2 border border-gray-300 transition-all rounded-md cursor-pointer ${
              speciality === "Dermatologist" ? "bg-primary text-white" : ""
            }`}
          >
            Dermatologist
          </p>

          <p
            onClick={() =>
              speciality === "Pediatricians"
                ? navigate(`/doctors`)
                : navigate(`/doctors/Pediatricians`)
            }
            className={`w-full sm:w-48 md:w-56 lg:w-64 pl-3 py-2 border border-gray-300 transition-all rounded-md cursor-pointer ${
              speciality === "Pediatricians" ? "bg-primary text-white" : ""
            }`}
          >
            Pediatricians
          </p>

          <p
            onClick={() =>
              speciality === "Neurologist"
                ? navigate(`/doctors`)
                : navigate(`/doctors/Neurologist`)
            }
            className={`w-full sm:w-48 md:w-56 lg:w-64 pl-3 py-2 border border-gray-300 transition-all rounded-md cursor-pointer ${
              speciality === "Neurologist" ? "bg-primary text-white" : ""
            }`}
          >
            Neurologist
          </p>

          <p
            onClick={() =>
              speciality === "Gastroenterologist"
                ? navigate(`/doctors`)
                : navigate(`/doctors/Gastroenterologist`)
            }
            className={`w-full sm:w-48 md:w-56 lg:w-64 pl-3 py-2 border border-gray-300 rounded-md transition-all cursor-pointer ${
              speciality === "Gastroenterologist" ? "bg-primary text-white" : ""
            }`}
          >
            Gastroenterologist
          </p>
        </div>
        <div className="w-full grid grid-cols-auto gap-4 pt-5 gap-y-4  px-6 sm:px-0">
          {filterDoc.map((item, index) => (
            <div
              onClick={() => navigate(`/appointment/${item._id}`)}
              className="border border-blue-200 rounded-xl overflow-hidden cursor-pointer hover:translate-y-[-10px] transition-all duration-500 ease-in-out"
              key={index}
            >
              <img className="bg-blue-200" src={item.image} alt="img" />
              <div className="p-4">
                <div className="flex items-center gap-2 text-sm text-center text-green-500 ">
                  <p className="w-2 h-2 rounded-full bg-green-500 "></p>
                  <p>Availabel</p>
                </div>

                <p className="text-gray-900 text-lg font-medium">{item.name}</p>
                <p className="text-gray-600  text-sm"> {item.speciality}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Doctors;
