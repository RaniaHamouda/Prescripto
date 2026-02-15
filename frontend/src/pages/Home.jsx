import React from "react";
import Header from "../components/Header";
import SpecialityMeno from "../components/specialityMeno";
import TopDoctors from "../components/TopDoctors";
import Banner from "../components/Banner";

const Home = () => {
  return (
    <div>
      <Header />
      <SpecialityMeno />
      <TopDoctors />
      <Banner />
    </div>
  );
};

export default Home;
