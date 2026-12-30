
import React from "react";
import "../styles/developer.css";

const skills = [
  "JavaScript",
  "React.js",
  "Node.js",
  "Express.js",
  "MongoDB",
  "Python",
  "Arduino",
  "Web Development",
];

const journey = [
  {
    title: "Programming Foundations",
    description:
      "Learning programming fundamentals, logical thinking, JavaScript, Python and C.",
  },
  {
    title: "Web Development",
    description:
      "Exploring frontend and backend development with React, Node.js, Express and MongoDB.",
  },
  {
    title: "Electronics & Robotics",
    description:
      "Building projects using Arduino, sensors, circuits and robotics.",
  },
  {
    title: "Building Nexora",
    description:
      "Developing a full-stack e-commerce platform with product management and GST billing features.",
  },
];

const projects = [
  {
    name: "E-Commerce Web App",
    description: "An e-commerce development project.",
    link: "https://github.com/Debdhwoni777/E-Commerce-Web-App",
  },
  {
    name: "Alap",
    description: "A real-time chat application project.",
    link: "https://github.com/Debdhwoni777/Alap",
  },
  {
    name: "GeoPoint",
    description: "A location-based development project.",
    link: "https://github.com/Debdhwoni777/GeoPoint",
  },
  {
    name: "PythonRoadmap",
    description: "A structured Python learning project.",
    link: "https://github.com/Debdhwoni777/PythonRoadmap",
  },
];

const futureGoals = [
  "Artificial Intelligence",
  "Machine Learning",
  "Cloud Computing",
  "Data Science",
  "Advanced Software Engineering",
];

function Developer() {
  return (
    <main className="developer-page">
      {/* HERO */}
      <section className="developer-hero">
        <div className="developer-hero-content">
          <div className="developer-avatar-wrapper">
            <img
              src="/dhwoni.png"
              alt="Debdhwoni Mondal"
              className="developer-avatar"
            />
          </div>

          <span className="developer-badge">
            THE DEVELOPER BEHIND NEXORA
          </span>

          <h1>
            Hi, I'm <span>Dhwoni.</span>
          </h1>

          <p className="developer-subtitle">
            Developer • Programmer • Tech Enthusiast
          </p>

          <p className="developer-intro">
            I'm Debdhwoni Mondal, a young developer passionate about
            programming, web development, electronics and technology.
            I enjoy learning new things and turning ideas into real projects.
          </p>

          <div className="developer-hero-actions">
            <a
              href="https://github.com/Debdhwoni777"
              target="_blank"
              rel="noreferrer"
              className="developer-btn primary-btn"
            >
              Visit GitHub
            </a>

            <a href="/" className="developer-btn secondary-btn">
              Back to Nexora
            </a>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="developer-section">
        <div className="developer-section-heading">
          <span>INTRODUCTION</span>
          <h2>About Me</h2>
        </div>

        <div className="developer-about-card">
          <p>
            I'm interested in understanding how technology works and
            creating useful digital experiences. My learning journey
            includes programming, web development, electronics and robotics.
          </p>
          <p>
            Nexora is one of my projects where I'm exploring how a
            modern e-commerce platform can be designed and developed.
          </p>
        </div>
      </section>

      {/* TECH STACK */}
      <section className="developer-section">
        <div className="developer-section-heading">
          <span>WHAT I EXPLORE</span>
          <h2>Tech Stack & Skills</h2>
        </div>

        <div className="developer-skills-grid">
          {skills.map((skill, index) => (
            <div className="developer-skill-card" key={index}>
              <span>{skill}</span>
            </div>
          ))}
        </div>
      </section>

      {/* JOURNEY */}
      <section className="developer-section">
        <div className="developer-section-heading">
          <span>MY PROGRESS</span>
          <h2>Learning Journey</h2>
        </div>

        <div className="developer-timeline">
          {journey.map((item, index) => (
            <div className="timeline-item" key={index}>
              <div className="timeline-number">{index + 1}</div>

              <div className="timeline-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* GITHUB PROJECTS */}
      <section className="developer-section">
        <div className="developer-section-heading">
          <span>MY WORK</span>
          <h2>GitHub Projects</h2>
        </div>

        <div className="developer-projects-grid">
          {projects.map((project, index) => (
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              className="developer-project-card"
              key={index}
            >
              <div className="project-card-top">
                <span className="project-icon">{"</>"}</span>
                <span className="project-arrow">↗</span>
              </div>

              <h3>{project.name}</h3>
              <p>{project.description}</p>

              <span className="project-link-text">
                View Repository →
              </span>
            </a>
          ))}
        </div>

        <a
          href="https://github.com/Debdhwoni777?tab=repositories"
          target="_blank"
          rel="noreferrer"
          className="all-repositories-link"
        >
          Explore All Repositories →
        </a>
      </section>

      {/* FUTURE GOALS */}
      <section className="developer-section">
        <div className="developer-section-heading">
          <span>WHAT'S NEXT</span>
          <h2>Future Goals</h2>
        </div>

        <div className="developer-goals-grid">
          {futureGoals.map((goal, index) => (
            <div className="developer-goal-card" key={index}>
              {goal}
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED PROJECT */}
      <section className="developer-section">
        <div className="developer-featured">
          <span>FEATURED PROJECT</span>
          <h2>NEXORA</h2>

          <p>
            A modern e-commerce platform focused on creating a smooth
            shopping experience and useful business management features.
          </p>

          <a href="/shop" className="developer-btn primary-btn">
            Explore Nexora →
          </a>
        </div>
      </section>

      {/* CONTACT & CONNECT */}
      <section className="developer-section" id="contact">
        <div className="developer-section-heading">
          <span>GET IN TOUCH</span>
          <h2>Contact & Connect</h2>
          <p>
            Have a question about my projects or want to connect?
            Feel free to reach out through my public channels.
          </p>
        </div>

        <div className="developer-contact-grid">
          <a
            href="mailto:dhwoni77@gmail.com"
            className="developer-contact-card"
          >
            <span className="contact-icon">✉</span>
            <div>
              <h3>Email</h3>
              <p>dhwoni77@gmail.com</p>
              <span>Send an Email ↗</span>
            </div>
          </a>

          <a
            href="https://github.com/Debdhwoni777"
            target="_blank"
            rel="noreferrer"
            className="developer-contact-card"
          >
            <span className="contact-icon">⌘</span>
            <div>
              <h3>GitHub</h3>
              <p>Debdhwoni777</p>
              <span>View GitHub Profile ↗</span>
            </div>
          </a>

          <a
            href="https://www.openstreetmap.org/search?query=Rampurhat%2C%20West%20Bengal%2C%20India"
            target="_blank"
            rel="noreferrer"
            className="developer-contact-card"
          >
            <span className="contact-icon">⌖</span>
            <div>
              <h3>Location</h3>
              <p>Rampurhat, West Bengal, India</p>
              <span>Explore Location on Map ↗</span>
            </div>
          </a>
        </div>

        <div className="developer-contact-note">
          <p>
            Thanks for visiting my developer profile. Keep learning,
            keep building and keep exploring technology.
          </p>
        </div>
      </section>

      {/* SIGNATURE */}
      <footer className="developer-signature">
        <p>
          Made with <span>♥</span> by Dhwoni
        </p>
        <small>© {new Date().getFullYear()} Debdhwoni Mondal</small>
      </footer>
    </main>
  );
}

export default Developer;
