import React from "react";
import "../../Styles/Purpose.css";
import { useTranslation } from "react-i18next";

function Purpose({ list }) {
  const { t } = useTranslation();

  return (
    <div className="purpose-item">
      <img src={list.icon} alt={t(list.title)} />
      <h3>{t(list.title)}</h3>
      <p>{t(list.description)}</p>
    </div>
  );
}

export default Purpose;
