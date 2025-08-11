import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Header from "../../components/Layout/Header";
import "../Styles/Home.css";
import Button from "../../components/UI/Button";
import hasbean from "../../assets/images/hasbean.jpg";
import Purposes from "../../components/Layout/PurposesList/Purposes";
import Footer from "../../components/Layout/Footer/Footer";

function Home() {
  const { t } = useTranslation();
  const infoRef = useRef(null);
  const quoteRef = useRef(null);
  const purposesRef = useRef(null);

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";

    const observerOptions = {
      threshold: 0.2,
      rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in-element');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    const elementsToAnimate = document.querySelectorAll('.animate-trigger');
    elementsToAnimate.forEach(element => {
      observer.observe(element);
    });

    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const heroSection = document.querySelector('.section-home');
      if (heroSection) {
        heroSection.style.backgroundPositionY = `calc(50% + ${scrollPosition * 0.3}px)`;
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  const scrollToSection = (ref) => {
    if (ref && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <Header />

      <section className="section-home">
        <div className="text-home">
          <h1 className="hero-title">HasBean</h1>
          <p className="hero-subtitle">{t("homeSubtitle")}</p>
          <div className="scroll-down-indicator" onClick={() => scrollToSection(infoRef)}>
            <span>{t("discoverMore")}</span>
            <div className="arrow-down"></div>
          </div>
        </div>
      </section>

      <main>
        <section className="elementor-section" ref={infoRef}>
          <div className="info-cafe animate-trigger">
            <div className="info-text-container">
              <p className="info-text">
                {t("introParagraph")}
              </p>
              <Link to="/about">
                <Button
                  className="more-button"
                  text={t("more")}
                />
              </Link>
            </div>
            <div className="cafe-image-container">
              <img src={hasbean} alt="HasBean" className="cafe-image" />
            </div>
          </div>
        </section>

        <section className="quote-section" ref={quoteRef}>
          <div className="quote-content animate-trigger">
            <p className="quote-label">HasBean</p>
            <h2 className="quote-text">
              {t("quoteLine1")}<br />
              <span className="quote-highlight">{t("quoteLine2")}</span>
            </h2>
            <div className="decorative-elements">
              <div className="circle circle-large"></div>
              <div className="circle circle-small"></div>
            </div>
          </div>
        </section>

        <section className="purpose-section" ref={purposesRef}>
          <div className="purpose-heading animate-trigger">
            <div className="heading-container">
              <h2 className="purpose-title">{t("whyHasBean")}</h2>
              <div className="title-underline"></div>
            </div>
          </div>
          <Purposes />
        </section>
      </main>
      <Footer />
    </>
  );
}

export default Home;
