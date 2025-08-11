import React, { useEffect, useState, useRef } from "react";
import "../Styles/About.css";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer/Footer";
import Basar from "../../assets/images/team/basar-celebi.jpg";
import Mustafa from "../../assets/images/team/mustafa-oguz-erkut.jpg";
import Vasif from "../../assets/images/team/vasif-maharramli.jpg";
import Dogasel from "../../assets/images/team/dogasel-gunel.jpg";
import { useTranslation } from "react-i18next";

function About() {
  const { t } = useTranslation();
  const [isAnimated, setIsAnimated] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const testimonialIntervalRef = useRef(null);

  useEffect(() => {
    setIsAnimated(true);
    const counters = document.querySelectorAll(".counter-up");

    const updateCount = (counter) => {
      const count = parseInt(counter.getAttribute("data-count"));
      const duration = parseInt(counter.getAttribute("data-duration"));
      let start = 0;
      const increment = count / (duration / 50);
      const interval = setInterval(() => {
        start += increment;
        if (start >= count) {
          start = count;
          clearInterval(interval);
        }
        counter.innerText = Math.ceil(start);
      }, 50);
    };

    const animateOnScroll = (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate");
          observer.unobserve(entry.target);
          if (entry.target.classList.contains("counter-up")) {
            updateCount(entry.target);
          }
        }
      });
    };

    const observer = new IntersectionObserver(animateOnScroll, {
      threshold: 0.3,
      rootMargin: "0px 0px -50px 0px"
    });

    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      observer.observe(el);
    });
    counters.forEach((counter) => observer.observe(counter));

    testimonialIntervalRef.current = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % 3);
    }, 5000);

    const testimonialSection = document.querySelector('.testimonial-section');
    if (testimonialSection) {
      observer.observe(testimonialSection);
    }

    return () => {
      observer.disconnect();
      if (testimonialIntervalRef.current) {
        clearInterval(testimonialIntervalRef.current);
      }
    };
  }, []);

  const handleTestimonialDotClick = (index) => {
    setCurrentTestimonial(index);
    clearInterval(testimonialIntervalRef.current);
    testimonialIntervalRef.current = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % 3);
    }, 5000);
  };

  const handleTestimonialHover = (isHovering) => {
    if (isHovering) {
      clearInterval(testimonialIntervalRef.current);
    } else {
      testimonialIntervalRef.current = setInterval(() => {
        setCurrentTestimonial(prev => (prev + 1) % 3);
      }, 5000);
    }
  };

  const values = [
    { title: t("artisanRoasting"), description: t("artisanDesc"), icon: "☕" },
    { title: t("communityConnection"), description: t("communityDesc"), icon: "🤝" },
    { title: t("ethicallySourced"), description: t("ethicallyDesc"), icon: "🌱" },
  ];

  const teamMembers = [
    { name: "Başar Çelebi", role: t("masterRoaster"), description: t("basarDesc"), image: Basar },
    { name: "Doğasel Günel", role: t("designer"), description: t("dogaselDesc"), image: Dogasel },
    { name: "Vasif Maharramli", role: t("headBarista"), description: t("vasifDesc"), image: Vasif },
    { name: "Mustafa Oğuzhan Erkut", role: t("storeManager"), description: t("mustafaDesc"), image: Mustafa }
  ];

  const countersData = [
    { count: 30, text: t("yearsOfCraftsmanship") },
    { count: 20000, text: t("happyCustomers") },
    { count: 7, text: t("uniqueBlends") },
    { count: 50, text: t("menuDelights") },
  ];

  const testimonials = [
    { quote: "HasBean is more than just great coffee. It's a place where I feel at home.", author: "Vedat MİLOR, Regular since 2012" },
    { quote: "The baristas remember my order and always have a smile. Best coffee in town!", author: "Oğul TÜRKKAN, Regular since 2019" },
    { quote: "Their single-origin Ethiopian beans changed how I think about coffee. Absolutely phenomenal.", author: "Dr. İlktan AR, Coffee Enthusiast" }
  ];

  return (
    <>
      <Header />

      <section className={`section-about ${isAnimated ? 'fade-in' : ''}`}>
        <div className="text-about">
          <h1 className={isAnimated ? 'slide-in' : ''}>{t("aboutHasbean")}</h1>
          <p className={isAnimated ? 'slide-in-delayed' : ''}>{t("aboutSubtitle")}</p>
          <button className={`scroll-down-btn ${isAnimated ? 'fade-in-delayed' : ''}`} onClick={() => document.querySelector('.story-section').scrollIntoView({ behavior: 'smooth' })}>
            <span>{t("discoverStory")}</span>
            <span className="arrow-down">↓</span>
          </button>
        </div>
      </section>

      <section className="story-section">
        <div className="story-content animate-on-scroll">
          <h2>{t("ourStory")}</h2>
          <p>{t("ourStoryParagraph")}</p>
        </div>
      </section>


      <section className="timeline-section">
        <div className="timeline-container animate-on-scroll">
          <h2>{t("ourJourney")}</h2>
          <div className="timeline">
            <div className="timeline-item">
              <div className="timeline-date">1995</div>
              <div className="timeline-content">
                <h3>{t("timelineTitle1")}</h3>
                <p>{t("timelineDesc1")}</p>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-date">2005</div>
              <div className="timeline-content">
                <h3>{t("timelineTitle2")}</h3>
                <p>{t("timelineDesc2")}</p>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-date">2015</div>
              <div className="timeline-content">
                <h3>{t("timelineTitle3")}</h3>
                <p>{t("timelineDesc3")}</p>
              </div>
            </div>
            <div className="timeline-item">
              <div className="timeline-date">{t("timelineToday")}</div>
              <div className="timeline-content">
                <h3>{t("timelineTitle4")}</h3>
                <p>{t("timelineDesc4")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>


      <section className="values-section">
        <h2 className="animate-on-scroll">{t("ourValues")}</h2>
        <div className="values-grid">
          {values.map((value, index) => (
            <div className="value-item animate-on-scroll" key={index} style={{ animationDelay: `${index * 0.2}s` }}>
              <div className="value-icon">{value.icon}</div>
              <h3>{value.title}</h3>
              <p>{value.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="counter-section">
        <div className="counter-container">
          {countersData.map((item, index) => (
            <div className="counter-item animate-on-scroll" key={index}>
              <h3>
                <span className="counter-up" data-count={item.count} data-duration="2000">0</span>
                <span className="counter-suffix">+</span>
              </h3>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="team-section">
        <h2 className="animate-on-scroll">{t("meetTeam")}</h2>
        <div className="team-grid">
          {teamMembers.map((member, index) => (
            <div className="team-member animate-on-scroll" key={index} style={{ animationDelay: `${index * 0.15}s` }}>
              <div className="team-photo-container">
                <img src={member.image} alt={`${member.name} photo`} className="team-photo" />
              </div>
              <div className="team-info">
                <h3>{member.name}</h3>
                <h4>{member.role}</h4>
                <p>{member.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </>
  );
}

export default About;
