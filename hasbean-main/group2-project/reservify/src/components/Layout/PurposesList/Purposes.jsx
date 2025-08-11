import React from "react";
import Purpose from "../Purpose/Purpose";
import icon1 from "../../../assets/images/icon1.png";
import icon2 from "../../../assets/images/icon2.png";
import icon3 from "../../../assets/images/icon3.png";
import icon4 from "../../../assets/images/icon4.png";
import "../../Styles/Purpose.css";

const purposeList = [
  {
    number: "1",
    icon: icon1,
    title: "noAdditivesTitle",
    description: "noAdditivesDesc"
  },
  {
    number: "2",
    icon: icon2,
    title: "supportAgricultureTitle",
    description: "supportAgricultureDesc"
  },
  {
    number: "3",
    icon: icon3,
    title: "friendlyStaffTitle",
    description: "friendlyStaffDesc"
  },
  {
    number: "4",
    icon: icon4,
    title: "experienceTitle",
    description: "experienceDesc"
  }
];

function Purposes() {
  return (
    <section className="part2-purpose">
      {purposeList.map((list) => (
        <Purpose list={list} key={list.number} />
      ))}
    </section>
  );
}

export default Purposes;
